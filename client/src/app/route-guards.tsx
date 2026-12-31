import type { ReactElement } from 'react';
import { type Location, Navigate, Outlet, ScrollRestoration } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { getToken } from '@/lib/token-storage';

function isLoggedIn(): boolean {
  return getToken() !== undefined;
}

export function ProtectedRoute(): ReactElement {
  return isLoggedIn() ? <CurrentPage /> : <Navigate to={ROUTES.LOGIN} replace />;
}

export function GuestRoute(): ReactElement {
  return isLoggedIn() ? <Navigate to={ROUTES.TODAY} replace /> : <CurrentPage />;
}

/** A new page opens at the top, and the back button returns to where the learner was. */
function CurrentPage(): ReactElement {
  return (
    <>
      <Outlet />
      <ScrollRestoration getKey={getScrollKey} />
    </>
  );
}

/** A page opened from the address bar always has the key "default", so its path is used instead. */
function getScrollKey({ key, pathname }: Location): string {
  return key === 'default' ? pathname : key;
}
