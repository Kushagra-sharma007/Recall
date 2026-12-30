import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';
import { usePageTitle } from '@/lib/use-page-title';

import { LoginForm } from '../components/login-form';
import { useExpiredLogin } from '../hooks/use-expired-login';

export function LoginPage(): ReactElement {
  usePageTitle('Log in');
  const isLoginExpired = useExpiredLogin() !== undefined;

  return (
    <AuthLayout
      brandHeading="Welcome back."
      brandCaption="Your reviews are waiting."
      title="Log in"
      description="Use the email you signed up with."
    >
      {isLoginExpired && (
        <p role="status" className="mb-4 rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary">
          Your login has ended. Log in again to continue where you stopped.
        </p>
      )}
      <LoginForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Recall?{' '}
        <Link to={ROUTES.SIGN_UP} className="text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
