import type { ReactElement } from 'react';
import { Navigate, Outlet } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { getToken } from '@/lib/token-storage';

function isLoggedIn(): boolean {
  return getToken() !== undefined;
}

export function ProtectedRoute(): ReactElement {
  return isLoggedIn() ? <Outlet /> : <Navigate to={ROUTES.LOGIN} replace />;
}

export function GuestRoute(): ReactElement {
  return isLoggedIn() ? <Navigate to={ROUTES.TODAY} replace /> : <Outlet />;
}
