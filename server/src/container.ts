import type { AppDependencies } from './app';
import { requireAuth } from './common/middleware/require-auth';
import { env } from './config/env';
import { GeminiProvider } from './infrastructure/llm/gemini-provider';
import { CachedSearchProvider } from './infrastructure/search/cached-search-provider';
import { SourceCacheRepository } from './infrastructure/search/source-cache.repository';
import { TavilySearchProvider } from './infrastructure/search/tavily-search-provider';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher';
import { JwtTokenService } from './infrastructure/security/jwt-token-service';
import { AuthController } from './modules/auth/auth.controller';
import { AuthService } from './modules/auth/auth.service';
import { LessonController } from './modules/lessons/lesson.controller';
import { LessonService } from './modules/lessons/lesson.service';
import { SettingsController } from './modules/settings/settings.controller';
import { SettingsService } from './modules/settings/settings.service';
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
  const searchProvider = new CachedSearchProvider(
    new TavilySearchProvider(env.TAVILY_API_KEY),
    new SourceCacheRepository(),
  );
  const lessonService = new LessonService(
    searchProvider,
    new GeminiProvider({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL }),
  );

  return {
    authenticate: requireAuth(tokenService),
    controllers: {
      auth: new AuthController(authService),
      settings: new SettingsController(settingsService),
      lessons: new LessonController(lessonService),
    },
  };
}
