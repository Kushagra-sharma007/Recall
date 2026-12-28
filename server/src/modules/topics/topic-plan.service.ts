import { PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { ConflictError } from '../../common/errors/http-errors';
import { type CalendarDate, getCalendarDate } from '../../common/utils/calendar-date';
import type { PlanSizer, Subtopic } from '../../core/planning/plan-sizer';
import type { ReviewScheduler } from '../../core/scheduling/review-scheduler';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { ILessonRepository } from '../lessons/lesson.repository';
import { moveReviewsBeforeTargetDate } from '../questions/move-reviews-before-target-date';
import type { IQuestionRepository } from '../questions/question.repository';
import type { IUserRepository } from '../users/user.repository';
import { canBecomePlan } from './can-become-plan';
import { canOpenEarly } from './can-open-early';
import { getWaitingDays } from './minutes-per-day-needed';
import type { IPlanDayRepository } from './plan-day.repository';
import { ensureTargetDateIsAfter } from './target-date';
import { toPlanDays } from './to-plan-days';
import type { ITopicRepository, Topic } from './topic.repository';
import type { UpdateTopicRequest } from './topic.types';

export interface ITopicPlanService {
  /** Changes or removes the target date, or studies the rest of the plan at another pace. */
  updateTopic(userId: string, topicId: string, request: UpdateTopicRequest): Promise<void>;
  /** Spreads the parts of a single lesson over the days of a plan. */
  makePlan(userId: string, topicId: string): Promise<void>;
  /** Opens the next day of the plan today, for a learner who wants to study more. */
  openNextDay(userId: string, topicId: string): Promise<void>;
}

export interface TopicPlanServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly lessonRepository: ILessonRepository;
  readonly questionRepository: IQuestionRepository;
  readonly planSizer: PlanSizer;
  readonly reviewScheduler: ReviewScheduler;
  readonly transactionRunner: ITransactionRunner;
}

interface TargetDateChange {
  /** Missing when the learner removes the date. */
  readonly targetDate?: CalendarDate;
  readonly today: CalendarDate;
  readonly dailyMinutes: number;
}

export class TopicPlanService implements ITopicPlanService {
  constructor(private readonly dependencies: TopicPlanServiceDependencies) {}

  async updateTopic(userId: string, topicId: string, request: UpdateTopicRequest): Promise<void> {
    const { userRepository, topicRepository, transactionRunner } = this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const today = getCalendarDate(new Date(), settings.timeZone);
    const { minutesPerDay } = request;
    const targetDate = request.targetDate ?? undefined;
    ensureTargetDateIsAfter(today, targetDate);

    await transactionRunner.run(async () => {
      const topic = await topicRepository.getForUser(topicId, userId);
      if (request.targetDate !== undefined) {
        const { dailyMinutes } = settings;
        await this.changeTargetDate(topic, { targetDate, today, dailyMinutes });
        await this.returnToDailyPace(topic, dailyMinutes, today);
      }
      if (minutesPerDay !== undefined) {
        await this.changePace(topic, minutesPerDay, today);
      }
    });
  }

  async makePlan(userId: string, topicId: string): Promise<void> {
    const { userRepository, topicRepository, planDayRepository, transactionRunner } =
      this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const today = getCalendarDate(new Date(), settings.timeZone);

    await transactionRunner.run(async () => {
      const topic = await topicRepository.getForUser(topicId, userId);
      const days = await planDayRepository.getForTopics([topicId]);
      const [lessonDay] = days;
      if (lessonDay === undefined || !canBecomePlan(topic, days)) {
        throw new ConflictError('This topic cannot be split into more days');
      }
      const { subtopics } = lessonDay;
      const minutesPerDay = getPlanMinutes(subtopics, settings.dailyMinutes);
      const plan = this.dependencies.planSizer.size({ subtopics, minutesPerDay, startDate: today });
      // A completed lesson stays as day 1, because its questions belong to it.
      const isStudied = lessonDay.status === PLAN_DAY_STATUS.COMPLETED;
      if (!isStudied) {
        await planDayRepository.deleteMany([lessonDay.id]);
        await this.dependencies.lessonRepository.deleteForTopic(topicId);
      }
      const dayNumber = isStudied ? lessonDay.dayNumber + 1 : lessonDay.dayNumber;
      const firstDay = { dayNumber, status: PLAN_DAY_STATUS.AVAILABLE };
      await planDayRepository.createMany(toPlanDays(topicId, plan.days, firstDay));
      await topicRepository.savePlan(topicId, { mode: TOPIC_MODE.PLAN, minutesPerDay });
    });
  }

  async openNextDay(userId: string, topicId: string): Promise<void> {
    const { userRepository, topicRepository, planDayRepository, transactionRunner } =
      this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const today = getCalendarDate(new Date(), settings.timeZone);

    await transactionRunner.run(async () => {
      await topicRepository.getForUser(topicId, userId);
      const days = await planDayRepository.getForTopics([topicId]);
      const nextDay = days.find((day, index) => canOpenEarly(day, days[index - 1], today));
      if (nextDay === undefined) {
        throw new ConflictError('The next day of this plan cannot be opened yet');
      }
      await planDayRepository.setUnlockDate(topicId, nextDay.dayNumber, today);
    });
  }

  private async changeTargetDate(topic: Topic, change: TargetDateChange): Promise<void> {
    const { targetDate, today, dailyMinutes } = change;
    await this.dependencies.topicRepository.saveTargetDate(topic.id, targetDate);
    if (targetDate !== undefined) {
      const limits = { targetDate, today, dailyMinutes };
      await moveReviewsBeforeTargetDate(this.dependencies, topic, limits);
    }
  }

  /** A faster pace was chosen for the old date, so a new date starts from the daily study time. */
  private async returnToDailyPace(
    topic: Topic,
    dailyMinutes: number,
    today: CalendarDate,
  ): Promise<void> {
    const days = await this.dependencies.planDayRepository.getForTopics([topic.id]);
    const isFasterPlan = topic.mode === TOPIC_MODE.PLAN && topic.minutesPerDay > dailyMinutes;
    if (isFasterPlan && getWaitingDays(days).length > 0) {
      await this.changePace(topic, dailyMinutes, today);
    }
  }

  /** Packs the days that were not opened yet again. The days before them stay as they are. */
  private async changePace(
    topic: Topic,
    minutesPerDay: number,
    startDate: CalendarDate,
  ): Promise<void> {
    const { topicRepository, planDayRepository, planSizer } = this.dependencies;
    const { id: topicId, mode } = topic;
    const waitingDays = getWaitingDays(await planDayRepository.getForTopics([topicId]));
    const [firstDay] = waitingDays;
    if (mode === TOPIC_MODE.SINGLE_LESSON || firstDay === undefined) {
      throw new ConflictError('This topic has no days left to plan again');
    }
    const subtopics = waitingDays.flatMap((day) => day.subtopics);
    const { days } = planSizer.size({ subtopics, minutesPerDay, startDate });
    const { dayNumber, status, unlockDate } = firstDay;
    await planDayRepository.deleteMany(waitingDays.map((day) => day.id));
    await planDayRepository.createMany(
      toPlanDays(topicId, days, { dayNumber, status, unlockDate }),
    );
    await topicRepository.savePlan(topicId, { mode, minutesPerDay });
  }
}

/** Parts that fit into one day are spread out, because the learner asked for a plan. */
function getPlanMinutes(subtopics: readonly Subtopic[], dailyMinutes: number): number {
  const minutes = subtopics.map((subtopic) => subtopic.minutes);
  const totalMinutes = minutes.reduce((total, partMinutes) => total + partMinutes, 0);
  return totalMinutes <= dailyMinutes ? Math.max(...minutes) : dailyMinutes;
}
