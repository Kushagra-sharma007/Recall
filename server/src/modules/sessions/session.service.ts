import { type CalendarDate, getCalendarDate } from '../../common/utils/calendar-date';
import type { MemoryCalculator } from '../../core/memory/memory-calculator';
import type { SessionPlanner, SessionQuestion } from '../../core/session/session-planner';
import type { IQuestionRepository, SavedQuestion } from '../questions/question.repository';
import { toStudiedQuestion } from '../questions/to-studied-question';
import type { IPlanDayRepository } from '../topics/plan-day.repository';
import type { ITopicRepository, Topic } from '../topics/topic.repository';
import type { IUserRepository } from '../users/user.repository';
import { findNewLesson } from './find-new-lesson';
import type { SessionReview, TodaySession } from './session.types';

export interface ISessionService {
  /** The due questions that fit in the daily study time, and the new lesson when there is room. */
  getTodaySession(userId: string): Promise<TodaySession>;
}

export interface SessionServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly questionRepository: IQuestionRepository;
  readonly memoryCalculator: MemoryCalculator;
  readonly sessionPlanner: SessionPlanner;
}

interface TopicQuestion extends SessionQuestion {
  readonly review: SessionReview;
}

interface LearnerDay {
  readonly today: CalendarDate;
  readonly timeZone: string;
}

export class SessionService implements ISessionService {
  constructor(private readonly dependencies: SessionServiceDependencies) {}

  async getTodaySession(userId: string): Promise<TodaySession> {
    const { userRepository, topicRepository, planDayRepository, questionRepository } =
      this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const { dailyMinutes, timeZone } = settings;
    const today = getCalendarDate(new Date(), timeZone);
    const topics = await topicRepository.getAllForUser(userId);
    const days = await planDayRepository.getForTopics(topics.map((topic) => topic.id));
    const questions = await questionRepository.getAllForUser(userId);

    const newLesson = findNewLesson({ topics, days, today });
    const session = this.dependencies.sessionPlanner.plan({
      questions: topics.flatMap((topic) =>
        this.getTopicQuestions(topic, questions, { today, timeZone }),
      ),
      hasNewLesson: newLesson !== undefined,
      dailyMinutes,
      today,
    });
    return {
      dailyMinutes,
      estimatedMinutes: session.estimatedMinutes,
      reviews: session.reviews.map(({ review }) => review),
      newLesson: session.includesNewLesson ? newLesson : undefined,
      remainingDue: session.remainingDue,
    };
  }

  private getTopicQuestions(
    topic: Topic,
    allQuestions: readonly SavedQuestion[],
    { today, timeZone }: LearnerDay,
  ): TopicQuestion[] {
    const questions = allQuestions.filter((question) => question.topicId === topic.id);
    const topicMemoryPercent = this.dependencies.memoryCalculator.calculateTopicPercent(
      questions.map((question) => toStudiedQuestion(question, timeZone)),
      today,
    );
    return questions.map((question) => ({
      id: question.id,
      type: question.type,
      nextReviewDate: question.nextReviewDate,
      lastGrade: question.lastGrade,
      lastReviewDate: question.lastReviewDate,
      isStarred: question.isStarred ?? false,
      topicMemoryPercent,
      review: toSessionReview(question, { topicTitle: topic.title, topicMemoryPercent }),
    }));
  }
}

function toSessionReview(
  { id: questionId, type, text, options, topicId, isStarred = false }: SavedQuestion,
  topic: Pick<SessionReview, 'topicTitle' | 'topicMemoryPercent'>,
): SessionReview {
  return { questionId, type, text, options, topicId, isStarred, ...topic };
}
