import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';
import { usePageTitle } from '@/lib/use-page-title';

import { SignUpForm } from '../components/sign-up-form';

export function SignUpPage(): ReactElement {
  usePageTitle('Sign up');

  return (
    <AuthLayout
      brandHeading="Remember what you learn."
      brandCaption="Reviews at 1, 3, 7, 15 and 30 days."
      title="Create your account"
      description="Takes a minute. Next you pick your daily study time."
    >
      <SignUpForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
