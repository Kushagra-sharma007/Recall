import type { AppDependencies } from './app';
import { requireAuth } from './common/middleware/require-auth';
import { env } from './config/env';
import { PlanSizer } from './core/planning/plan-sizer';
import { ProviderFactory } from './infrastructure/provider-factory';
import { SourceCacheRepository } from './infrastructure/search/source-cache.repository';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher';
import { JwtTokenService } from './infrastructure/security/jwt-token-service';
import { AuthController } from './modules/auth/auth.controller';
import { AuthService } from './modules/auth/auth.service';
import { LessonController } from './modules/lessons/lesson.controller';
import { LessonService } from './modules/lessons/lesson.service';
import { SettingsController } from './modules/settings/settings.controller';
import { SettingsService } from './modules/settings/settings.service';
import { TopicController } from './modules/topics/topic.controller';
import { TopicService } from './modules/topics/topic.service';
import { UserRepository } from './modules/users/user.repository';

export function createDependencies(): AppDependencies {
  const userRepository = new UserRepository();
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService({
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
  });
  const authService = new AuthService(userRepository, passwordHasher, tokenService);
  const settingsService = new SettingsService(userRepository);
  const providerFactory = new ProviderFactory(env, new SourceCacheRepository());
  const searchProvider = providerFactory.createSearchProvider();
  const llmProvider = providerFactory.createLLMProvider();
  const lessonService = new LessonService(searchProvider, llmProvider);
  const topicService = new TopicService({
    userRepository,
    searchProvider,
    llmProvider,
    planSizer: new PlanSizer(),
  });

  return {
    authenticate: requireAuth(tokenService),
    controllers: {
      auth: new AuthController(authService),
      settings: new SettingsController(settingsService),
      lessons: new LessonController(lessonService),
      topics: new TopicController(topicService),
    },
  };
}
