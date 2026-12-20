import type { ReactElement } from 'react';
import { Outlet } from 'react-router';

import { TopNav } from '@/components/layout/top-nav';
import { WarmHorizon } from '@/components/layout/warm-horizon';

export function AppShell(): ReactElement {
  return (
    <div className="relative isolate min-h-svh">
      <WarmHorizon />
      <TopNav />
      <main className="mx-auto max-w-6xl px-6 pt-12 pb-16">
        <Outlet />
      </main>
    </div>
  );
}
