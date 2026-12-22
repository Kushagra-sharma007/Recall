import type { AppDependencies } from './app';
import { requireAuth } from './common/middleware/require-auth';
import { env } from './config/env';
import { FallbackLLMProvider } from './infrastructure/llm/fallback-llm-provider';
import { GeminiProvider } from './infrastructure/llm/gemini-provider';
import { GroqProvider } from './infrastructure/llm/groq-provider';
import type { ILLMProvider } from './infrastructure/llm/llm-provider';
import { CachedSearchProvider } from './infrastructure/search/cached-search-provider';
import { ExaSearchProvider } from './infrastructure/search/exa-search-provider';
import { FallbackSearchProvider } from './infrastructure/search/fallback-search-provider';
import type { ISearchProvider } from './infrastructure/search/search-provider';
import { SourceCacheRepository } from './infrastructure/search/source-cache.repository';
import { TavilySearchProvider } from './infrastructure/search/tavily-search-provider';
import { WikipediaSearchProvider } from './infrastructure/search/wikipedia-search-provider';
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
  const lessonService = new LessonService(createSearchProvider(), createLLMProvider());

  return {
    authenticate: requireAuth(tokenService),
    controllers: {
      auth: new AuthController(authService),
      settings: new SettingsController(settingsService),
      lessons: new LessonController(lessonService),
    },
  };
}

function createSearchProvider(): ISearchProvider {
  const sourceCache = new SourceCacheRepository();
  const providers: ISearchProvider[] = [
    new TavilySearchProvider(env.TAVILY_API_KEY),
    ...(env.EXA_API_KEY ? [new ExaSearchProvider(env.EXA_API_KEY)] : []),
    new WikipediaSearchProvider(),
  ];
  return new FallbackSearchProvider(
    providers.map((provider) => new CachedSearchProvider(provider, sourceCache)),
  );
}

function createLLMProvider(): ILLMProvider {
  return new FallbackLLMProvider([
    new GeminiProvider({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL }),
    ...(env.GROQ_API_KEY
      ? [new GroqProvider({ apiKey: env.GROQ_API_KEY, model: env.GROQ_MODEL })]
      : []),
  ]);
}
