import { PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { type CalendarDate, getCalendarDate } from '../../common/utils/calendar-date';
import type { PlanSizer, SizedDay, Subtopic } from '../../core/planning/plan-sizer';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { IBrainDumpRepository } from '../brain-dumps/brain-dump.repository';
import type { ILessonRepository } from '../lessons/lesson.repository';
import type { IQuestionRepository } from '../questions/question.repository';
import type { IAttemptRepository } from '../reviews/attempt.repository';
import type { IUserRepository } from '../users/user.repository';
import type { PlanDayRecord } from './plan-day.model';
import type { IPlanDayRepository, PlanDay } from './plan-day.repository';
import { ensureTargetDateIsAfter } from './target-date';
import { toTopicDay } from './topic-day';
import type { ITopicAnalysisRepository } from './topic-analysis.repository';
import type { ITopicRepository, Topic } from './topic.repository';
import type { CreatedTopic, CreateTopicRequest, TopicDetail, TopicSummary } from './topic.types';

export interface ITopicService {
  createTopic(userId: string, request: CreateTopicRequest): Promise<CreatedTopic>;
  getTopics(userId: string): Promise<TopicSummary[]>;
  getTopic(userId: string, topicId: string): Promise<TopicDetail>;
  /** Deletes the topic and everything that belongs to it. */
  deleteTopic(userId: string, topicId: string): Promise<void>;
}

export interface TopicServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly analysisRepository: ITopicAnalysisRepository;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly lessonRepository: ILessonRepository;
  readonly brainDumpRepository: IBrainDumpRepository;
  readonly questionRepository: IQuestionRepository;
  readonly attemptRepository: IAttemptRepository;
  readonly planSizer: PlanSizer;
  readonly transactionRunner: ITransactionRunner;
}

interface NewTopic extends CreateTopicRequest {
  userId: string;
  minutesPerDay: number;
  startDate: CalendarDate;
}

export class TopicService implements ITopicService {
  constructor(private readonly dependencies: TopicServiceDependencies) {}

  async createTopic(userId: string, request: CreateTopicRequest): Promise<CreatedTopic> {
    const { userRepository, transactionRunner } = this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const today = getCalendarDate(new Date(), settings.timeZone);
    ensureTargetDateIsAfter(today, request.targetDate);

    const minutesPerDay = request.minutesPerDay ?? settings.dailyMinutes;
    const newTopic = { ...request, userId, minutesPerDay, startDate: today };
    return transactionRunner.run(() => this.saveTopicWithDays(newTopic));
  }

  async getTopics(userId: string): Promise<TopicSummary[]> {
    const { topicRepository, planDayRepository } = this.dependencies;
    const topics = await topicRepository.getAllForUser(userId);
    const days = await planDayRepository.getForTopics(topics.map((topic) => topic.id));
    return topics.map((topic) => {
      const daysOfTopic = days.filter((day) => day.topicId === topic.id);
      return toTopicSummary(topic, daysOfTopic);
    });
  }

  async getTopic(userId: string, topicId: string): Promise<TopicDetail> {
    const { userRepository, topicRepository, planDayRepository, brainDumpRepository } =
      this.dependencies;
    const topic = await topicRepository.getForUser(topicId, userId);
    const { settings } = await userRepository.getById(userId);
    const days = await planDayRepository.getForTopics([topicId]);
    const context = {
      brainDumps: await brainDumpRepository.getForTopic(topicId),
      today: getCalendarDate(new Date(), settings.timeZone),
    };
    return { ...toTopicSummary(topic, days), days: days.map((day) => toTopicDay(day, context)) };
  }

  async deleteTopic(userId: string, topicId: string): Promise<void> {
    const { dependencies } = this;
    await dependencies.transactionRunner.run(async () => {
      await dependencies.topicRepository.deleteForUser(topicId, userId);
      await dependencies.planDayRepository.deleteForTopic(topicId);
      await dependencies.lessonRepository.deleteForTopic(topicId);
      await dependencies.brainDumpRepository.deleteForTopic(topicId);
      await dependencies.questionRepository.deleteForTopic(topicId);
      await dependencies.attemptRepository.deleteForTopic(topicId);
    });
  }

  private async saveTopicWithDays(newTopic: NewTopic): Promise<CreatedTopic> {
    const { analysisRepository, topicRepository, planDayRepository } = this.dependencies;
    const { analysisId, userId, mode, minutesPerDay, targetDate } = newTopic;
    const { title, inputType, subtopics } = await analysisRepository.takeForUser(
      analysisId,
      userId,
    );
    const topic = await topicRepository.create({
      userId,
      title,
      inputType,
      mode,
      minutesPerDay,
      targetDate,
    });
    const days = this.splitIntoDays(subtopics, newTopic);
    await planDayRepository.createMany(days.map((day) => toPlanDay(topic.id, day)));
    return { topicId: topic.id };
  }

  private splitIntoDays(subtopics: readonly Subtopic[], newTopic: NewTopic): readonly SizedDay[] {
    const { mode, minutesPerDay, startDate } = newTopic;
    // A single lesson covers the whole topic, so all of it goes into one day.
    const dailyLimit = mode === TOPIC_MODE.SINGLE_LESSON ? Infinity : minutesPerDay;
    return this.dependencies.planSizer.size({ subtopics, minutesPerDay: dailyLimit, startDate })
      .days;
  }
}

function toPlanDay(topicId: string, day: SizedDay): PlanDayRecord {
  return {
    topicId,
    dayNumber: day.dayNumber,
    subtopics: [...day.subtopics],
    estimatedMinutes: day.minutes,
    status: day.dayNumber === 1 ? PLAN_DAY_STATUS.AVAILABLE : PLAN_DAY_STATUS.LOCKED,
  };
}

function toTopicSummary(topic: Topic, days: readonly PlanDay[]): TopicSummary {
  return {
    topicId: topic.id,
    title: topic.title,
    mode: topic.mode,
    targetDate: topic.targetDate ?? undefined,
    completedDays: days.filter((day) => day.status === PLAN_DAY_STATUS.COMPLETED).length,
    totalDays: days.length,
  };
}
