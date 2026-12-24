import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';

import { LoginForm } from '../components/login-form';

export function LoginPage(): ReactElement {
  return (
    <AuthLayout
      brandHeading="Welcome back."
      brandCaption="Your reviews are waiting."
      title="Log in"
      description="Use the email you signed up with."
    >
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
