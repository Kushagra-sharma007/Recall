import {
  ACTIVITY_CALENDAR_DAYS,
  DASHBOARD_STARRED_QUESTIONS,
} from '../../common/constants/dashboard';
import { addDays, getCalendarDate } from '../../common/utils/calendar-date';
import type { MemoryCalculator } from '../../core/memory/memory-calculator';
import type { PlanSizer } from '../../core/planning/plan-sizer';
import { getCurrentStreakDays } from '../../core/streak/streak-rules';
import type { ActivityLog, IActivityLogRepository } from '../activity/activity-log.repository';
import { getSavedStreak } from '../activity/user-streak';
import type { IQuestionRepository, SavedQuestion } from '../questions/question.repository';
import { getTopicMemoryPercent, type LearnerDay } from '../questions/topic-memory';
import { countDays } from '../topics/count-days';
import { getLateOpenDate } from '../topics/late-open-date';
import { getMinutesPerDayNeeded } from '../topics/minutes-per-day-needed';
import type { IPlanDayRepository, PlanDay } from '../topics/plan-day.repository';
import { toTopicSummary } from '../topics/topic-summary';
import type { ITopicRepository, Topic } from '../topics/topic.repository';
import type { IUserRepository } from '../users/user.repository';
import type { ActivityDay, Dashboard, DashboardQuestion, DashboardTopic } from './dashboard.types';

export interface IDashboardService {
  getDashboard(userId: string): Promise<Dashboard>;
}

export interface DashboardServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly questionRepository: IQuestionRepository;
  readonly activityLogRepository: IActivityLogRepository;
  readonly memoryCalculator: MemoryCalculator;
  readonly planSizer: PlanSizer;
}

/** What belongs to all topics of the learner. */
interface StudyData {
  readonly days: readonly PlanDay[];
  readonly questions: readonly SavedQuestion[];
}

export class DashboardService implements IDashboardService {
  constructor(private readonly dependencies: DashboardServiceDependencies) {}

  async getDashboard(userId: string): Promise<Dashboard> {
    const { userRepository, topicRepository, planDayRepository, questionRepository } =
      this.dependencies;
    const user = await userRepository.getById(userId);
    const { timeZone } = user.settings;
    const today = getCalendarDate(new Date(), timeZone);
    const topics = await topicRepository.getAllForUser(userId);
    const days = await planDayRepository.getForTopics(topics.map((topic) => topic.id));
    const questions = await questionRepository.getAllForUser(userId);
    const activityLogs = await this.dependencies.activityLogRepository.getSince(
      userId,
      addDays(today, 1 - ACTIVITY_CALENDAR_DAYS),
    );
    const starredQuestions = getStarredQuestions(questions);

    return {
      name: user.name,
      today,
      streak: getCurrentStreakDays(getSavedStreak(user), today),
      activity: activityLogs.map(toActivityDay),
      topics: topics.map((topic) =>
        this.toDashboardTopic(topic, { days, questions }, { today, timeZone }),
      ),
      starredCount: starredQuestions.length,
      starredQuestions: starredQuestions.slice(0, DASHBOARD_STARRED_QUESTIONS),
    };
  }

  private toDashboardTopic(
    topic: Topic,
    studyData: StudyData,
    learnerDay: LearnerDay,
  ): DashboardTopic {
    const { memoryCalculator, planSizer } = this.dependencies;
    const { today } = learnerDay;
    const days = studyData.days.filter((day) => day.topicId === topic.id);
    const questions = studyData.questions.filter((question) => question.topicId === topic.id);
    return {
      ...toTopicSummary(topic, countDays(days)),
      memoryPercent:
        questions.length === 0
          ? undefined
          : getTopicMemoryPercent(memoryCalculator, questions, learnerDay),
      dueCount: questions.filter((question) => question.nextReviewDate <= today).length,
      minutesPerDayNeeded: getMinutesPerDayNeeded(planSizer, { topic, days, today }),
      lateOpenDate: getLateOpenDate({ topic, days, today }),
    };
  }
}

function toActivityDay({ date, reviewsDone, lessonsDone }: ActivityLog): ActivityDay {
  return { date, count: reviewsDone + lessonsDone };
}

function getStarredQuestions(questions: readonly SavedQuestion[]): DashboardQuestion[] {
  return questions
    .filter((question) => question.isStarred)
    .sort((first, second) => first.nextReviewDate.localeCompare(second.nextReviewDate))
    .map(({ id: questionId, text }) => ({ questionId, text }));
}
