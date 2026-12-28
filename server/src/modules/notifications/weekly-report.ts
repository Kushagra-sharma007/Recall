import { FULL_PERCENT, GRADE } from '../../common/constants/grading';
import { WEEKLY_REPORT_DAYS, WEEKLY_REPORT_MAX_PLANS } from '../../common/constants/notifications';
import { TOPIC_MODE } from '../../common/constants/topics';
import { addDays, type CalendarDate, getCalendarDate } from '../../common/utils/calendar-date';
import type { MemoryCalculator } from '../../core/memory/memory-calculator';
import { getCurrentStreakDays } from '../../core/streak/streak-rules';
import type { IActivityLogRepository } from '../activity/activity-log.repository';
import { getSavedStreak } from '../activity/user-streak';
import type { IQuestionRepository, SavedQuestion } from '../questions/question.repository';
import { getTopicMemoryPercent, type LearnerDay } from '../questions/topic-memory';
import type { Attempt, IAttemptRepository } from '../reviews/attempt.repository';
import type { IPlanDayRepository } from '../topics/plan-day.repository';
import { toTopicSummary } from '../topics/topic-summary';
import type { ITopicRepository, Topic } from '../topics/topic.repository';
import type { TopicSummary } from '../topics/topic.types';
import type { User } from '../users/user.repository';

export interface TopicMemory {
  readonly title: string;
  readonly memoryPercent: number;
}

export interface WeeklyReport {
  readonly studyDays: number;
  readonly streak: number;
  readonly reviewsDone: number;
  /** Missing when nothing was reviewed. */
  readonly correctPercent?: number;
  readonly lessonsDone: number;
  /** The plans that are not finished yet. */
  readonly plans: readonly TopicSummary[];
  /** The best topic first. */
  readonly topicMemories: readonly TopicMemory[];
  readonly mostMissedQuestion?: string;
}

export interface WeeklyReportDependencies {
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly questionRepository: IQuestionRepository;
  readonly attemptRepository: IAttemptRepository;
  readonly activityLogRepository: IActivityLogRepository;
  readonly memoryCalculator: MemoryCalculator;
}

/** What the learner did in the seven days before today. */
export async function getWeeklyReport(
  dependencies: WeeklyReportDependencies,
  user: User,
  now: Date,
): Promise<WeeklyReport> {
  const today = getCalendarDate(now, user.settings.timeZone);
  const topics = await dependencies.topicRepository.getAllForUser(user.id);
  const questions = await dependencies.questionRepository.getAllForUser(user.id);
  const attempts = await getAttemptsOfWeek(dependencies, user, today);
  const logs = await dependencies.activityLogRepository.getSince(
    user.id,
    addDays(today, -WEEKLY_REPORT_DAYS),
  );
  const weekLogs = logs.filter((log) => log.date < today);

  return {
    studyDays: weekLogs.length,
    streak: getCurrentStreakDays(getSavedStreak(user), today),
    reviewsDone: attempts.length,
    correctPercent: getCorrectPercent(attempts),
    lessonsDone: weekLogs.reduce((total, log) => total + log.lessonsDone, 0),
    plans: await getOpenPlans(dependencies, topics),
    topicMemories: rankTopics(dependencies.memoryCalculator, topics, {
      questions,
      learnerDay: { today, timeZone: user.settings.timeZone },
    }),
    mostMissedQuestion: findMostMissedQuestion(attempts, questions),
  };
}

async function getAttemptsOfWeek(
  { attemptRepository }: WeeklyReportDependencies,
  { id: userId, settings }: User,
  today: CalendarDate,
): Promise<Attempt[]> {
  const firstDay = addDays(today, -WEEKLY_REPORT_DAYS);
  // One day more, because the day of the learner starts earlier than the UTC day in some places.
  const attempts = await attemptRepository.getSince(userId, new Date(addDays(firstDay, -1)));
  return attempts.filter(({ createdAt }) => {
    const date = getCalendarDate(createdAt, settings.timeZone);
    return date >= firstDay && date < today;
  });
}

function getCorrectPercent(attempts: readonly Attempt[]): number | undefined {
  const correctCount = attempts.filter(({ grade }) => grade === GRADE.CORRECT).length;
  return attempts.length === 0
    ? undefined
    : Math.round((correctCount / attempts.length) * FULL_PERCENT);
}

async function getOpenPlans(
  { planDayRepository }: WeeklyReportDependencies,
  topics: readonly Topic[],
): Promise<TopicSummary[]> {
  const plans = topics.filter(({ mode }) => mode === TOPIC_MODE.PLAN);
  const days = await planDayRepository.getForTopics(plans.map(({ id }) => id));
  return plans
    .map((plan) =>
      toTopicSummary(
        plan,
        days.filter(({ topicId }) => topicId === plan.id),
      ),
    )
    .filter(({ completedDays, totalDays }) => completedDays < totalDays)
    .slice(0, WEEKLY_REPORT_MAX_PLANS);
}

interface MemoryData {
  readonly questions: readonly SavedQuestion[];
  readonly learnerDay: LearnerDay;
}

function rankTopics(
  memoryCalculator: MemoryCalculator,
  topics: readonly Topic[],
  { questions, learnerDay }: MemoryData,
): TopicMemory[] {
  return topics
    .map(({ id, title }) => ({
      title,
      questions: questions.filter(({ topicId }) => topicId === id),
    }))
    .filter((topic) => topic.questions.length > 0)
    .map((topic) => ({
      title: topic.title,
      memoryPercent: getTopicMemoryPercent(memoryCalculator, topic.questions, learnerDay),
    }))
    .sort((first, second) => second.memoryPercent - first.memoryPercent);
}

/** A question that was deleted in the meantime is left out. */
function findMostMissedQuestion(
  attempts: readonly Attempt[],
  questions: readonly SavedQuestion[],
): string | undefined {
  const missedIds = attempts
    .filter(({ grade }) => grade === GRADE.WRONG)
    .map(({ questionId }) => questionId);
  const [mostMissed] = questions
    .map(({ id, text }) => ({
      text,
      count: missedIds.filter((missedId) => missedId === id).length,
    }))
    .filter(({ count }) => count > 0)
    .sort((first, second) => second.count - first.count);
  return mostMissed?.text;
}
