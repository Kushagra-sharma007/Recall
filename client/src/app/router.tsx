import { createBrowserRouter, Navigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { LoginPage } from '@/features/auth/pages/login-page';
import { SignUpPage } from '@/features/auth/pages/sign-up-page';
import { TodayPage } from '@/features/dashboard/pages/today-page';

export const router = createBrowserRouter([
  { path: ROUTES.TODAY, element: <TodayPage /> },
  { path: ROUTES.LOGIN, element: <LoginPage /> },
  { path: ROUTES.SIGN_UP, element: <SignUpPage /> },
  { path: '*', element: <Navigate to={ROUTES.TODAY} replace /> },
]);
