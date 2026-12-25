import { ANALYSIS_TIME_LIMIT_MS, INPUT_TYPE } from '../../common/constants/topics';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { getCalendarDate } from '../../common/utils/calendar-date';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import type { PlanSizer, SizedPlan } from '../../core/planning/plan-sizer';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider } from '../../infrastructure/search/search-provider';
import { findSources } from '../lessons/find-sources';
import type { IUserRepository } from '../users/user.repository';
import { generateSubtopics } from './generate-subtopics';
import { ensureTargetDateIsAfter } from './target-date';
import type { ITopicAnalysisRepository } from './topic-analysis.repository';
import type {
  CheckTargetDateRequest,
  PlanPreview,
  TargetDateCheck,
  TopicAnalysis,
} from './topic.types';

export interface ITopicAnalysisService {
  analyzeTopic(userId: string, topic: string): Promise<TopicAnalysis>;
  /** Suggests a faster plan when the one for the daily study time ends after the target date. */
  checkTargetDate(userId: string, request: CheckTargetDateRequest): Promise<TargetDateCheck>;
}

export interface TopicAnalysisServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly analysisRepository: ITopicAnalysisRepository;
  readonly searchProvider: ISearchProvider;
  readonly llmProvider: ILLMProvider;
  readonly planSizer: PlanSizer;
}

export class TopicAnalysisService implements ITopicAnalysisService {
  constructor(private readonly dependencies: TopicAnalysisServiceDependencies) {}

  analyzeTopic(userId: string, topic: string): Promise<TopicAnalysis> {
    return withTimeLimit(
      this.createAnalysis(userId, topic),
      ANALYSIS_TIME_LIMIT_MS,
      new ExternalServiceError('Topic', 'this is taking too long, please try again'),
    );
  }

  async checkTargetDate(
    userId: string,
    { analysisId, targetDate }: CheckTargetDateRequest,
  ): Promise<TargetDateCheck> {
    const { userRepository, analysisRepository, planSizer } = this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const startDate = getCalendarDate(new Date(), settings.timeZone);
    ensureTargetDateIsAfter(startDate, targetDate);

    const { subtopics } = await analysisRepository.getForUser(analysisId, userId);
    const minutesPerDay = settings.dailyMinutes;
    const plan = planSizer.size({ subtopics, minutesPerDay, startDate, targetDate });
    if (plan.minutesPerDayNeeded === undefined) {
      return {};
    }
    const fasterMinutes = plan.minutesPerDayNeeded;
    const fasterPlan = planSizer.size({ subtopics, minutesPerDay: fasterMinutes, startDate });
    return { fasterPlan: toPlanPreview(fasterPlan, fasterMinutes) };
  }

  private async createAnalysis(userId: string, topic: string): Promise<TopicAnalysis> {
    const { userRepository, analysisRepository, searchProvider, llmProvider, planSizer } =
      this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const sources = await findSources(searchProvider, topic);
    const subtopics = await generateSubtopics(llmProvider, topic, sources);
    const plan = planSizer.size({
      subtopics,
      minutesPerDay: settings.dailyMinutes,
      startDate: getCalendarDate(new Date(), settings.timeZone),
    });
    const inputType = INPUT_TYPE.TOPIC;
    const { id } = await analysisRepository.create({ userId, title: topic, inputType, subtopics });
    return {
      analysisId: id,
      inputType,
      suggestedMode: plan.mode,
      totalMinutes: plan.totalMinutes,
      subtopics,
      ...toPlanPreview(plan, settings.dailyMinutes),
    };
  }
}

function toPlanPreview({ days, endDate }: SizedPlan, minutesPerDay: number): PlanPreview {
  return { minutesPerDay, suggestedDays: days.length, endDate, days };
}
