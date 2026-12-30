import { createBrowserRouter } from 'react-router';

import { GuestRoute, ProtectedRoute } from '@/app/route-guards';
import { NotFoundPage } from '@/components/common/not-found-page';
import { AppShell } from '@/components/layout/app-shell';
import { FocusLayout } from '@/components/layout/focus-layout';
import { ROUTES } from '@/constants/routes';
import { LoginPage } from '@/features/auth/pages/login-page';
import { SignUpPage } from '@/features/auth/pages/sign-up-page';
import { TodayPage } from '@/features/dashboard/pages/today-page';
import { AddTopicPage } from '@/features/lessons/pages/add-topic-page';
import { LessonPage } from '@/features/lessons/pages/lesson-page';
import { StarredPage } from '@/features/questions/pages/starred-page';
import { TopicQuestionsPage } from '@/features/questions/pages/topic-questions-page';
import { SessionPage } from '@/features/sessions/pages/session-page';
import { SettingsPage } from '@/features/settings/pages/settings-page';
import { SetupPage } from '@/features/settings/pages/setup-page';
import { TopicPage } from '@/features/topics/pages/topic-page';
import { TopicsPage } from '@/features/topics/pages/topics-page';

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.SIGN_UP, element: <SignUpPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      { path: ROUTES.SETUP, element: <SetupPage /> },
      {
        element: <FocusLayout />,
        children: [
          { path: ROUTES.LESSON, element: <LessonPage /> },
          { path: ROUTES.SESSION, element: <SessionPage /> },
        ],
      },
      {
        element: <AppShell />,
        children: [
          { path: ROUTES.TODAY, element: <TodayPage /> },
          { path: ROUTES.TOPICS, element: <TopicsPage /> },
          { path: ROUTES.ADD_TOPIC, element: <AddTopicPage /> },
          { path: ROUTES.TOPIC, element: <TopicPage /> },
          { path: ROUTES.TOPIC_QUESTIONS, element: <TopicQuestionsPage /> },
          { path: ROUTES.STARRED, element: <StarredPage /> },
          { path: ROUTES.SETTINGS, element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
