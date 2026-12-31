import { TOPIC_MODE } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { PlanSizer, SizedDay, Subtopic } from '../../core/planning/plan-sizer';
import type { ITransactionRunner } from '../../database/transaction-runner';
import type { IBrainDumpRepository } from '../brain-dumps/brain-dump.repository';
import type { ILessonRepository } from '../lessons/lesson.repository';
import type { IQuestionRepository } from '../questions/question.repository';
import type { IAttemptRepository } from '../reviews/attempt.repository';
import { getLearnerToday } from '../users/learner-today';
import type { IUserRepository } from '../users/user.repository';
import { canBecomePlan } from './can-become-plan';
import { countDays } from './count-days';
import { isSameTopic } from './is-same-topic';
import type { IPlanDayRepository } from './plan-day.repository';
import { getLateOpenDate } from './late-open-date';
import { getMinutesPerDayNeeded } from './minutes-per-day-needed';
import type { ILinkContentRepository } from './link-content.repository';
import { ensureTargetDateIsAfter } from './target-date';
import { toPlanDays } from './to-plan-days';
import { toTopicDay } from './topic-day';
import type { ITopicAnalysisRepository } from './topic-analysis.repository';
import { toTopicSummary } from './topic-summary';
import type { ITopicRepository } from './topic.repository';
import type {
  CreatedTopic,
  CreateTopicRequest,
  ExistingTopicCheck,
  TopicDetail,
  TopicSummary,
} from './topic.types';

export interface ITopicService {
  /** Looks for a topic with the same name or link, before the search and the AI are used. */
  checkExistingTopic(userId: string, input: string): Promise<ExistingTopicCheck>;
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
  readonly linkContentRepository: ILinkContentRepository;
  readonly lessonRepository: ILessonRepository;
  readonly brainDumpRepository: IBrainDumpRepository;
  readonly questionRepository: IQuestionRepository;
  readonly attemptRepository: IAttemptRepository;
  readonly planSizer: PlanSizer;
  readonly transactionRunner: ITransactionRunner;
}

interface TopicToSave extends CreateTopicRequest {
  userId: string;
  minutesPerDay: number;
  startDate: CalendarDate;
}

export class TopicService implements ITopicService {
  constructor(private readonly dependencies: TopicServiceDependencies) {}

  async checkExistingTopic(userId: string, input: string): Promise<ExistingTopicCheck> {
    const topics = await this.dependencies.topicRepository.getAllForUser(userId);
    const topic = topics.find((candidate) => isSameTopic(candidate, input));
    return topic ? { existingTopic: { topicId: topic.id, title: topic.title } } : {};
  }

  async createTopic(userId: string, request: CreateTopicRequest): Promise<CreatedTopic> {
    const { userRepository, transactionRunner } = this.dependencies;
    const { settings, today } = await getLearnerToday(userRepository, userId);
    ensureTargetDateIsAfter(today, request.targetDate);

    const minutesPerDay = request.minutesPerDay ?? settings.dailyMinutes;
    const topicToSave = { ...request, userId, minutesPerDay, startDate: today };
    return transactionRunner.run(() => this.saveTopicWithDays(topicToSave));
  }

  async getTopics(userId: string): Promise<TopicSummary[]> {
    const { topicRepository, planDayRepository } = this.dependencies;
    const topics = await topicRepository.getAllForUser(userId);
    const dayCounts = await planDayRepository.countByTopic(topics.map((topic) => topic.id));
    return topics.map((topic) => toTopicSummary(topic, dayCounts.get(topic.id)));
  }

  async getTopic(userId: string, topicId: string): Promise<TopicDetail> {
    const { userRepository, topicRepository, planDayRepository, brainDumpRepository, planSizer } =
      this.dependencies;
    const topic = await topicRepository.getForUser(topicId, userId);
    const { today } = await getLearnerToday(userRepository, userId);
    const days = await planDayRepository.getForTopics([topicId]);
    const brainDumps = await brainDumpRepository.getForTopic(topicId);
    return {
      ...toTopicSummary(topic, countDays(days)),
      minutesPerDayNeeded: getMinutesPerDayNeeded(planSizer, { topic, days, today }),
      lateOpenDate: getLateOpenDate({ topic, days, today }),
      canBecomePlan: canBecomePlan(topic, days),
      sourceUrl: topic.sourceUrl ?? undefined,
      days: days.map((day, index) =>
        toTopicDay(day, { brainDumps, today, previousDay: days[index - 1] }),
      ),
    };
  }

  async deleteTopic(userId: string, topicId: string): Promise<void> {
    const { dependencies } = this;
    await dependencies.transactionRunner.run(async () => {
      await dependencies.topicRepository.deleteForUser(topicId, userId);
      await dependencies.planDayRepository.deleteForTopic(topicId);
      await dependencies.linkContentRepository.deleteForTopic(topicId);
      await dependencies.lessonRepository.deleteForTopic(topicId);
      await dependencies.brainDumpRepository.deleteForTopic(topicId);
      await dependencies.questionRepository.deleteForTopic(topicId);
      await dependencies.attemptRepository.deleteForTopic(topicId);
    });
  }

  private async saveTopicWithDays(topicToSave: TopicToSave): Promise<CreatedTopic> {
    const { analysisRepository, topicRepository, planDayRepository, linkContentRepository } =
      this.dependencies;
    const { analysisId, userId, mode, minutesPerDay, targetDate } = topicToSave;
    const analysis = await analysisRepository.takeForUser(analysisId, userId);
    const { title, inputType, sourceUrl, subtopics, sections } = analysis;
    const topic = await topicRepository.create({
      userId,
      title,
      inputType,
      sourceUrl,
      mode,
      minutesPerDay,
      targetDate,
    });
    if (sections) {
      await linkContentRepository.create({ topicId: topic.id, sections });
    }
    const days = this.splitIntoDays(subtopics, topicToSave);
    await planDayRepository.createMany(toPlanDays(topic.id, days));
    return { topicId: topic.id };
  }

  private splitIntoDays(
    subtopics: readonly Subtopic[],
    { mode, minutesPerDay, startDate }: TopicToSave,
  ): readonly SizedDay[] {
    // A single lesson covers the whole topic, so all of it goes into one day.
    const dailyLimit = mode === TOPIC_MODE.SINGLE_LESSON ? Infinity : minutesPerDay;
    return this.dependencies.planSizer.size({ subtopics, minutesPerDay: dailyLimit, startDate })
      .days;
  }
}
