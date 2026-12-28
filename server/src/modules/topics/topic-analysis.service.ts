import { ANALYSIS_TIME_LIMIT_MS } from '../../common/constants/topics';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import type { PlanSizer, SizedPlan } from '../../core/planning/plan-sizer';
import { getLearnerToday } from '../users/learner-today';
import type { IUserRepository } from '../users/user.repository';
import { analyzeInput, type AnalyzeInputDependencies } from './analyze-input';
import { ensureTargetDateIsAfter } from './target-date';
import type { ITopicAnalysisRepository } from './topic-analysis.repository';
import type {
  CheckTargetDateRequest,
  PlanPreview,
  TargetDateCheck,
  TopicAnalysis,
} from './topic.types';

export interface ITopicAnalysisService {
  /** The input is a topic, or a link to an article or a YouTube video. */
  analyzeTopic(userId: string, input: string): Promise<TopicAnalysis>;
  /** Suggests a faster plan when the one for the daily study time ends after the target date. */
  checkTargetDate(userId: string, request: CheckTargetDateRequest): Promise<TargetDateCheck>;
}

export interface TopicAnalysisServiceDependencies extends AnalyzeInputDependencies {
  readonly userRepository: IUserRepository;
  readonly analysisRepository: ITopicAnalysisRepository;
  readonly planSizer: PlanSizer;
}

export class TopicAnalysisService implements ITopicAnalysisService {
  constructor(private readonly dependencies: TopicAnalysisServiceDependencies) {}

  analyzeTopic(userId: string, input: string): Promise<TopicAnalysis> {
    return withTimeLimit(
      this.createAnalysis(userId, input),
      ANALYSIS_TIME_LIMIT_MS,
      new ExternalServiceError('Topic', 'this is taking too long, please try again'),
    );
  }

  async checkTargetDate(
    userId: string,
    { analysisId, targetDate }: CheckTargetDateRequest,
  ): Promise<TargetDateCheck> {
    const { userRepository, analysisRepository, planSizer } = this.dependencies;
    const { settings, today } = await getLearnerToday(userRepository, userId);
    ensureTargetDateIsAfter(today, targetDate);

    const { subtopics } = await analysisRepository.getForUser(analysisId, userId);
    const minutesPerDay = settings.dailyMinutes;
    const plan = planSizer.size({ subtopics, minutesPerDay, startDate: today, targetDate });
    if (plan.minutesPerDayNeeded === undefined) {
      return {};
    }
    const fasterMinutes = plan.minutesPerDayNeeded;
    const fasterPlan = planSizer.size({
      subtopics,
      minutesPerDay: fasterMinutes,
      startDate: today,
    });
    return { fasterPlan: toPlanPreview(fasterPlan, fasterMinutes) };
  }

  private async createAnalysis(userId: string, input: string): Promise<TopicAnalysis> {
    const { userRepository, analysisRepository, planSizer } = this.dependencies;
    const { settings, today } = await getLearnerToday(userRepository, userId);
    const analyzedInput = await analyzeInput(this.dependencies, input);
    const { title, inputType, subtopics } = analyzedInput;
    const plan = planSizer.size({
      subtopics,
      minutesPerDay: settings.dailyMinutes,
      startDate: today,
    });
    const { id } = await analysisRepository.create({ userId, ...analyzedInput });
    return {
      analysisId: id,
      title,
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
