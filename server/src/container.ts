import type { AppDependencies } from './app';
import type { LinkInputType } from './common/constants/topics';
import { requireAuth } from './common/middleware/require-auth';
import { env } from './config/env';
import { MemoryCalculator } from './core/memory/memory-calculator';
import { PlanSizer } from './core/planning/plan-sizer';
import { FixedIntervalStrategy } from './core/scheduling/fixed-interval-strategy';
import { LoadBalancer } from './core/scheduling/load-balancer';
import { ReviewScheduler } from './core/scheduling/review-scheduler';
import { TargetDateLimiter } from './core/scheduling/target-date-limiter';
import { SessionPlanner } from './core/session/session-planner';
import { type ITransactionRunner, MongooseTransactionRunner } from './database/transaction-runner';
import type { IContentExtractor } from './infrastructure/extractors/content-extractor';
import type { ILLMProvider } from './infrastructure/llm/llm-provider';
import type { INotifier } from './infrastructure/notifier/notifier';
import { ProviderFactory } from './infrastructure/provider-factory';
import type { ISearchProvider } from './infrastructure/search/search-provider';
import { SourceCacheRepository } from './infrastructure/search/source-cache.repository';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher';
import { JwtTokenService } from './infrastructure/security/jwt-token-service';
import {
  ActivityLogRepository,
  type IActivityLogRepository,
} from './modules/activity/activity-log.repository';
import { AuthController } from './modules/auth/auth.controller';
import { AuthService } from './modules/auth/auth.service';
import {
  BrainDumpRepository,
  type IBrainDumpRepository,
} from './modules/brain-dumps/brain-dump.repository';
import { BrainDumpService } from './modules/brain-dumps/brain-dump.service';
import { DashboardController } from './modules/dashboard/dashboard.controller';
import { DashboardService } from './modules/dashboard/dashboard.service';
import { LessonController } from './modules/lessons/lesson.controller';
import { type ILessonRepository, LessonRepository } from './modules/lessons/lesson.repository';
import { LessonService } from './modules/lessons/lesson.service';
import {
  type INotificationService,
  NotificationService,
} from './modules/notifications/notification.service';
import { QuestionController } from './modules/questions/question.controller';
import {
  type IQuestionRepository,
  QuestionRepository,
} from './modules/questions/question.repository';
import { QuestionService } from './modules/questions/question.service';
import { QuestionListService } from './modules/questions/question-list.service';
import { AttemptRepository, type IAttemptRepository } from './modules/reviews/attempt.repository';
import { McqEvaluator } from './modules/reviews/mcq-evaluator';
import { ReviewController } from './modules/reviews/review.controller';
import { ReviewService } from './modules/reviews/review.service';
import { ShortAnswerEvaluator } from './modules/reviews/short-answer-evaluator';
import { SessionController } from './modules/sessions/session.controller';
import { type ISessionService, SessionService } from './modules/sessions/session.service';
import { SettingsController } from './modules/settings/settings.controller';
import { SettingsService } from './modules/settings/settings.service';
import { type IPlanDayRepository, PlanDayRepository } from './modules/topics/plan-day.repository';
import {
  type ILinkContentRepository,
  LinkContentRepository,
} from './modules/topics/link-content.repository';
import { TopicAnalysisRepository } from './modules/topics/topic-analysis.repository';
import { TopicAnalysisService } from './modules/topics/topic-analysis.service';
import { TopicPlanService } from './modules/topics/topic-plan.service';
import { TopicController } from './modules/topics/topic.controller';
import { type ITopicRepository, TopicRepository } from './modules/topics/topic.repository';
import { TopicService } from './modules/topics/topic.service';
import { type IUserRepository, UserRepository } from './modules/users/user.repository';

interface Dependencies extends AppDependencies {
  /** Missing when no email account is set up. */
  readonly notificationService?: INotificationService;
}

export function createDependencies(): Dependencies {
  const userRepository = new UserRepository();
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService({
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
  });
  const authService = new AuthService(userRepository, passwordHasher, tokenService);
  const settingsService = new SettingsService(userRepository);
  const shared = createSharedDependencies(userRepository);
  const sessionService = new SessionService({ ...shared, sessionPlanner: new SessionPlanner() });

  return {
    authenticate: requireAuth(tokenService),
    controllers: {
      auth: new AuthController(authService),
      settings: new SettingsController(settingsService),
      lessons: new LessonController(new LessonService(shared), new BrainDumpService(shared)),
      topics: createTopicController(shared),
      sessions: new SessionController(sessionService),
      reviews: createReviewController(shared),
      questions: new QuestionController(
        new QuestionService(shared),
        new QuestionListService(shared),
      ),
      dashboard: new DashboardController(new DashboardService(shared)),
    },
    notificationService: createNotificationService(shared, sessionService),
  };
}

interface SharedDependencies {
  readonly userRepository: IUserRepository;
  readonly searchProvider: ISearchProvider;
  readonly contentExtractors: Record<LinkInputType, IContentExtractor>;
  readonly llmProvider: ILLMProvider;
  readonly notifier?: INotifier;
  readonly topicRepository: ITopicRepository;
  readonly planDayRepository: IPlanDayRepository;
  readonly linkContentRepository: ILinkContentRepository;
  readonly lessonRepository: ILessonRepository;
  readonly brainDumpRepository: IBrainDumpRepository;
  readonly questionRepository: IQuestionRepository;
  readonly attemptRepository: IAttemptRepository;
  readonly activityLogRepository: IActivityLogRepository;
  readonly reviewScheduler: ReviewScheduler;
  readonly memoryCalculator: MemoryCalculator;
  readonly planSizer: PlanSizer;
  readonly transactionRunner: ITransactionRunner;
}

function createSharedDependencies(userRepository: IUserRepository): SharedDependencies {
  const providerFactory = new ProviderFactory(env, new SourceCacheRepository());
  const targetDateLimiter = new TargetDateLimiter();
  const revisionStrategy = new FixedIntervalStrategy();
  return {
    userRepository,
    searchProvider: providerFactory.createSearchProvider(),
    contentExtractors: providerFactory.createContentExtractors(),
    llmProvider: providerFactory.createLLMProvider(),
    notifier: providerFactory.createNotifier(),
    topicRepository: new TopicRepository(),
    planDayRepository: new PlanDayRepository(),
    linkContentRepository: new LinkContentRepository(),
    lessonRepository: new LessonRepository(),
    brainDumpRepository: new BrainDumpRepository(),
    questionRepository: new QuestionRepository(),
    attemptRepository: new AttemptRepository(),
    activityLogRepository: new ActivityLogRepository(),
    reviewScheduler: new ReviewScheduler(
      revisionStrategy,
      targetDateLimiter,
      new LoadBalancer(targetDateLimiter),
    ),
    memoryCalculator: new MemoryCalculator(revisionStrategy),
    planSizer: new PlanSizer(),
    transactionRunner: new MongooseTransactionRunner(),
  };
}

function createTopicController(shared: SharedDependencies): TopicController {
  const dependencies = { ...shared, analysisRepository: new TopicAnalysisRepository() };
  return new TopicController(
    new TopicService(dependencies),
    new TopicAnalysisService(dependencies),
    new TopicPlanService(dependencies),
  );
}

function createReviewController(shared: SharedDependencies): ReviewController {
  const reviewService = new ReviewService({
    ...shared,
    mcqEvaluator: new McqEvaluator(),
    shortAnswerEvaluator: new ShortAnswerEvaluator(shared.llmProvider),
  });
  return new ReviewController(reviewService);
}

function createNotificationService(
  { notifier, ...shared }: SharedDependencies,
  sessionService: ISessionService,
): INotificationService | undefined {
  if (notifier === undefined) {
    return undefined;
  }
  return new NotificationService({ ...shared, sessionService, notifier, appUrl: env.CLIENT_URL });
}
