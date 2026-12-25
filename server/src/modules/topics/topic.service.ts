import { PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { ValidationError } from '../../common/errors/http-errors';
import { type CalendarDate, getCalendarDate } from '../../common/utils/calendar-date';
import type { PlanSizer, SizedDay, Subtopic } from '../../core/planning/plan-sizer';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { IUserRepository } from '../users/user.repository';
import type { PlanDayRecord } from './plan-day.model';
import type { IPlanDayRepository } from './plan-day.repository';
import type { ITopicAnalysisRepository } from './topic-analysis.repository';
import type { ITopicRepository } from './topic.repository';
import type { CreatedTopic, CreateTopicRequest } from './topic.types';

export interface ITopicService {
  createTopic(userId: string, request: CreateTopicRequest): Promise<CreatedTopic>;
}

export interface TopicServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly analysisRepository: ITopicAnalysisRepository;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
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

function ensureTargetDateIsAfter(today: CalendarDate, targetDate?: CalendarDate): void {
  if (targetDate !== undefined && targetDate <= today) {
    const message = 'The target date must be after today';
    throw new ValidationError(message, [{ field: 'targetDate', message }]);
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
