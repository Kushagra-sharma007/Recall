import { ANALYSIS_TIME_LIMIT_MS, INPUT_TYPE } from '../../common/constants/topics';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { getCalendarDate } from '../../common/utils/calendar-date';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import type { PlanSizer } from '../../core/planning/plan-sizer';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider } from '../../infrastructure/search/search-provider';
import { findSources } from '../lessons/find-sources';
import type { IUserRepository } from '../users/user.repository';
import { generateSubtopics } from './generate-subtopics';
import type { TopicAnalysis } from './topic.types';

export interface ITopicService {
  analyzeTopic(userId: string, topic: string): Promise<TopicAnalysis>;
}

export interface TopicServiceDependencies {
  readonly userRepository: IUserRepository;
  readonly searchProvider: ISearchProvider;
  readonly llmProvider: ILLMProvider;
  readonly planSizer: PlanSizer;
}

export class TopicService implements ITopicService {
  constructor(private readonly dependencies: TopicServiceDependencies) {}

  analyzeTopic(userId: string, topic: string): Promise<TopicAnalysis> {
    return withTimeLimit(
      this.createAnalysis(userId, topic),
      ANALYSIS_TIME_LIMIT_MS,
      new ExternalServiceError('Topic', 'this is taking too long, please try again'),
    );
  }

  private async createAnalysis(userId: string, topic: string): Promise<TopicAnalysis> {
    const { userRepository, searchProvider, llmProvider, planSizer } = this.dependencies;
    const { settings } = await userRepository.getById(userId);
    const sources = await findSources(searchProvider, topic);
    const subtopics = await generateSubtopics(llmProvider, topic, sources);
    const plan = planSizer.size({
      subtopics,
      minutesPerDay: settings.dailyMinutes,
      startDate: getCalendarDate(new Date(), settings.timeZone),
    });
    return {
      inputType: INPUT_TYPE.TOPIC,
      suggestedMode: plan.mode,
      totalMinutes: plan.totalMinutes,
      minutesPerDay: settings.dailyMinutes,
      suggestedDays: plan.days.length,
      endDate: plan.endDate,
      subtopics,
      days: plan.days,
    };
  }
}
