import type { AppDependencies } from './app';
import { requireAuth } from './common/middleware/require-auth';
import { env } from './config/env';
import { PlanSizer } from './core/planning/plan-sizer';
import { FixedIntervalStrategy } from './core/scheduling/fixed-interval-strategy';
import { LoadBalancer } from './core/scheduling/load-balancer';
import { ReviewScheduler } from './core/scheduling/review-scheduler';
import { TargetDateLimiter } from './core/scheduling/target-date-limiter';
import { type ITransactionRunner, MongooseTransactionRunner } from './database/transaction-runner';
import type { ILLMProvider } from './infrastructure/llm/llm-provider';
import { ProviderFactory } from './infrastructure/provider-factory';
import type { ISearchProvider } from './infrastructure/search/search-provider';
import { SourceCacheRepository } from './infrastructure/search/source-cache.repository';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher';
import { JwtTokenService } from './infrastructure/security/jwt-token-service';
import { AuthController } from './modules/auth/auth.controller';
import { AuthService } from './modules/auth/auth.service';
import {
  BrainDumpRepository,
  type IBrainDumpRepository,
} from './modules/brain-dumps/brain-dump.repository';
import { BrainDumpService } from './modules/brain-dumps/brain-dump.service';
import { LessonController } from './modules/lessons/lesson.controller';
import { type ILessonRepository, LessonRepository } from './modules/lessons/lesson.repository';
import { LessonService } from './modules/lessons/lesson.service';
import {
  type IQuestionRepository,
  QuestionRepository,
} from './modules/questions/question.repository';
import { SettingsController } from './modules/settings/settings.controller';
import { SettingsService } from './modules/settings/settings.service';
import { type IPlanDayRepository, PlanDayRepository } from './modules/topics/plan-day.repository';
import { TopicAnalysisRepository } from './modules/topics/topic-analysis.repository';
import { TopicAnalysisService } from './modules/topics/topic-analysis.service';
import { TopicController } from './modules/topics/topic.controller';
import { type ITopicRepository, TopicRepository } from './modules/topics/topic.repository';
import { TopicService } from './modules/topics/topic.service';
import { type IUserRepository, UserRepository } from './modules/users/user.repository';

export function createDependencies(): AppDependencies {
  const userRepository = new UserRepository();
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService({
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
  });
  const authService = new AuthService(userRepository, passwordHasher, tokenService);
  const settingsService = new SettingsService(userRepository);
  const shared = createSharedDependencies(userRepository);

  return {
    authenticate: requireAuth(tokenService),
    controllers: {
      auth: new AuthController(authService),
      settings: new SettingsController(settingsService),
      lessons: new LessonController(new LessonService(shared), new BrainDumpService(shared)),
      topics: createTopicController(shared),
    },
  };
}

interface SharedDependencies {
  readonly userRepository: IUserRepository;
  readonly searchProvider: ISearchProvider;
  readonly llmProvider: ILLMProvider;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly lessonRepository: ILessonRepository;
  readonly brainDumpRepository: IBrainDumpRepository;
  readonly questionRepository: IQuestionRepository;
  readonly reviewScheduler: ReviewScheduler;
  readonly transactionRunner: ITransactionRunner;
}

function createSharedDependencies(userRepository: IUserRepository): SharedDependencies {
  const providerFactory = new ProviderFactory(env, new SourceCacheRepository());
  const targetDateLimiter = new TargetDateLimiter();
  return {
    userRepository,
    searchProvider: providerFactory.createSearchProvider(),
    llmProvider: providerFactory.createLLMProvider(),
    topicRepository: new TopicRepository(),
    planDayRepository: new PlanDayRepository(),
    lessonRepository: new LessonRepository(),
    brainDumpRepository: new BrainDumpRepository(),
    questionRepository: new QuestionRepository(),
    reviewScheduler: new ReviewScheduler(
      new FixedIntervalStrategy(),
      targetDateLimiter,
      new LoadBalancer(targetDateLimiter),
    ),
    transactionRunner: new MongooseTransactionRunner(),
  };
}

function createTopicController(shared: SharedDependencies): TopicController {
  const dependencies = {
    ...shared,
    analysisRepository: new TopicAnalysisRepository(),
    planSizer: new PlanSizer(),
  };
  return new TopicController(
    new TopicService(dependencies),
    new TopicAnalysisService(dependencies),
  );
}
