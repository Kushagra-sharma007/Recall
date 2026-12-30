import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { RecallLogo } from '@/components/common/recall-logo';
import { NightSky } from '@/components/layout/night-sky';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { usePageTitle } from '@/lib/use-page-title';
import { cn } from '@/lib/utils';

export function NotFoundPage(): ReactElement {
  usePageTitle('Page not found');

  return (
    <main className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden p-6 text-center">
      <NightSky />
      <RecallLogo />
      <p className="mt-10 font-heading text-7xl font-semibold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold">This page doesn't exist</h1>
      <p className="mt-2 text-muted-foreground">The link may be old or mistyped.</p>
      <Link
        to={ROUTES.TODAY}
        className={cn(buttonVariants({ size: 'lg' }), 'mt-8 rounded-full px-6')}
      >
        Go to Today
      </Link>
    </main>
  );
}
