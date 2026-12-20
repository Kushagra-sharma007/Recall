import { createBrowserRouter, Navigate } from 'react-router';

import { TodayPage } from '@/features/dashboard/pages/today-page';

export const router = createBrowserRouter([
  { path: '/', element: <TodayPage /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
