import type { Express, NextFunction, Request, RequestHandler, Response } from 'express';

import { type AppDependencies, createApp } from '../app';
import { AuthController } from '../modules/auth/auth.controller';
import type { IBrainDumpService } from '../modules/brain-dumps/brain-dump.service';
import type { BrainDumpResult } from '../modules/brain-dumps/brain-dump.types';
import { DashboardController } from '../modules/dashboard/dashboard.controller';
import type { IDashboardService } from '../modules/dashboard/dashboard.service';
import type { Dashboard } from '../modules/dashboard/dashboard.types';
import { LessonController } from '../modules/lessons/lesson.controller';
import type { ILessonService } from '../modules/lessons/lesson.service';
import type { LessonDetail } from '../modules/lessons/lesson.types';
import type { IAuthService } from '../modules/auth/auth.service';
import type { AuthResponse } from '../modules/auth/auth.types';
import { QuestionController } from '../modules/questions/question.controller';
import type { IQuestionService } from '../modules/questions/question.service';
import type { IQuestionListService } from '../modules/questions/question-list.service';
import type { QuestionDetail } from '../modules/questions/question-list.types';
import type { ChangedReviewDate } from '../modules/questions/review-date.types';
import { ReviewController } from '../modules/reviews/review.controller';
import type { IReviewService } from '../modules/reviews/review.service';
import type { ReviewResult, SubmitAnswersResult } from '../modules/reviews/review.types';
import { SessionController } from '../modules/sessions/session.controller';
import type { ISessionService } from '../modules/sessions/session.service';
import type { TodaySession } from '../modules/sessions/session.types';
import { SettingsController } from '../modules/settings/settings.controller';
import type { ISettingsService } from '../modules/settings/settings.service';
import type { Settings } from '../modules/settings/settings.types';
import type { ITopicAnalysisService } from '../modules/topics/topic-analysis.service';
import type { ITopicPlanService } from '../modules/topics/topic-plan.service';
import { TopicController } from '../modules/topics/topic.controller';
import type { ITopicService } from '../modules/topics/topic.service';
import type {
  CreatedTopic,
  ExistingTopicCheck,
  TargetDateCheck,
  TopicAnalysis,
  TopicDetail,
  TopicSummary,
} from '../modules/topics/topic.types';

export const TEST_CLIENT_URL = 'http://localhost:5173';
export const TEST_USER_ID = 'test-user';

class UnusedAuthService implements IAuthService {
  register(): Promise<AuthResponse> {
    return Promise.reject(new Error('register is not used in this test'));
  }

  login(): Promise<AuthResponse> {
    return Promise.reject(new Error('login is not used in this test'));
  }
}

class UnusedSettingsService implements ISettingsService {
  getSettings(): Promise<Settings> {
    return Promise.reject(new Error('getSettings is not used in this test'));
  }

  updateSettings(): Promise<Settings> {
    return Promise.reject(new Error('updateSettings is not used in this test'));
  }
}

class UnusedLessonService implements ILessonService {
  openLesson(): Promise<LessonDetail> {
    return Promise.reject(new Error('openLesson is not used in this test'));
  }
}

class UnusedBrainDumpService implements IBrainDumpService {
  submitBrainDump(): Promise<BrainDumpResult> {
    return Promise.reject(new Error('submitBrainDump is not used in this test'));
  }
}

class UnusedTopicService implements ITopicService {
  checkExistingTopic(): Promise<ExistingTopicCheck> {
    return Promise.reject(new Error('checkExistingTopic is not used in this test'));
  }

  createTopic(): Promise<CreatedTopic> {
    return Promise.reject(new Error('createTopic is not used in this test'));
  }

  getTopics(): Promise<TopicSummary[]> {
    return Promise.reject(new Error('getTopics is not used in this test'));
  }

  getTopic(): Promise<TopicDetail> {
    return Promise.reject(new Error('getTopic is not used in this test'));
  }

  deleteTopic(): Promise<void> {
    return Promise.reject(new Error('deleteTopic is not used in this test'));
  }
}

class UnusedTopicAnalysisService implements ITopicAnalysisService {
  analyzeTopic(): Promise<TopicAnalysis> {
    return Promise.reject(new Error('analyzeTopic is not used in this test'));
  }

  checkTargetDate(): Promise<TargetDateCheck> {
    return Promise.reject(new Error('checkTargetDate is not used in this test'));
  }
}

class UnusedTopicPlanService implements ITopicPlanService {
  updateTopic(): Promise<void> {
    return Promise.reject(new Error('updateTopic is not used in this test'));
  }

  makePlan(): Promise<void> {
    return Promise.reject(new Error('makePlan is not used in this test'));
  }

  openNextDay(): Promise<void> {
    return Promise.reject(new Error('openNextDay is not used in this test'));
  }
}

class UnusedSessionService implements ISessionService {
  getTodaySession(): Promise<TodaySession> {
    return Promise.reject(new Error('getTodaySession is not used in this test'));
  }
}

class UnusedReviewService implements IReviewService {
  answerMcq(): Promise<ReviewResult> {
    return Promise.reject(new Error('answerMcq is not used in this test'));
  }

  submitAnswers(): Promise<SubmitAnswersResult> {
    return Promise.reject(new Error('submitAnswers is not used in this test'));
  }
}

class UnusedQuestionService implements IQuestionService {
  changeReviewDate(): Promise<ChangedReviewDate> {
    return Promise.reject(new Error('changeReviewDate is not used in this test'));
  }

  starQuestion(): Promise<void> {
    return Promise.reject(new Error('starQuestion is not used in this test'));
  }

  unstarQuestion(): Promise<void> {
    return Promise.reject(new Error('unstarQuestion is not used in this test'));
  }

  editQuestion(): Promise<void> {
    return Promise.reject(new Error('editQuestion is not used in this test'));
  }

  deleteQuestion(): Promise<void> {
    return Promise.reject(new Error('deleteQuestion is not used in this test'));
  }
}

class UnusedQuestionListService implements IQuestionListService {
  getStarredQuestions(): Promise<QuestionDetail[]> {
    return Promise.reject(new Error('getStarredQuestions is not used in this test'));
  }

  getTopicQuestions(): Promise<QuestionDetail[]> {
    return Promise.reject(new Error('getTopicQuestions is not used in this test'));
  }
}

class UnusedDashboardService implements IDashboardService {
  getDashboard(): Promise<Dashboard> {
    return Promise.reject(new Error('getDashboard is not used in this test'));
  }
}

function logInTestUser(request: Request, _response: Response, next: NextFunction): void {
  request.userId = TEST_USER_ID;
  next();
}

interface TestAppOverrides {
  authService?: IAuthService;
  settingsService?: ISettingsService;
  lessonService?: ILessonService;
  brainDumpService?: IBrainDumpService;
  topicService?: ITopicService;
  topicAnalysisService?: ITopicAnalysisService;
  topicPlanService?: ITopicPlanService;
  sessionService?: ISessionService;
  reviewService?: IReviewService;
  questionService?: IQuestionService;
  questionListService?: IQuestionListService;
  dashboardService?: IDashboardService;
  authenticate?: RequestHandler;
}

export function createTestApp(overrides: TestAppOverrides = {}): Express {
  const dependencies: AppDependencies = {
    authenticate: overrides.authenticate ?? logInTestUser,
    controllers: {
      auth: new AuthController(overrides.authService ?? new UnusedAuthService()),
      settings: new SettingsController(overrides.settingsService ?? new UnusedSettingsService()),
      lessons: new LessonController(
        overrides.lessonService ?? new UnusedLessonService(),
        overrides.brainDumpService ?? new UnusedBrainDumpService(),
      ),
      topics: new TopicController(
        overrides.topicService ?? new UnusedTopicService(),
        overrides.topicAnalysisService ?? new UnusedTopicAnalysisService(),
        overrides.topicPlanService ?? new UnusedTopicPlanService(),
      ),
      sessions: new SessionController(overrides.sessionService ?? new UnusedSessionService()),
      reviews: new ReviewController(overrides.reviewService ?? new UnusedReviewService()),
      questions: new QuestionController(
        overrides.questionService ?? new UnusedQuestionService(),
        overrides.questionListService ?? new UnusedQuestionListService(),
      ),
      dashboard: new DashboardController(
        overrides.dashboardService ?? new UnusedDashboardService(),
      ),
    },
  };
  return createApp({ clientUrl: TEST_CLIENT_URL, ...dependencies });
}
