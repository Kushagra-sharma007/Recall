import type { ReactElement } from 'react';

import { LoadError } from '@/components/common/load-error';
import { TodaySessionCard } from '@/features/sessions/components/today-session-card';
import { useTodaySession } from '@/features/sessions/hooks/use-today-session';

export function TodayPage(): ReactElement {
  return (
    <section className="grid grid-cols-1 gap-8">
      <h1 className="text-4xl font-semibold">Today</h1>
      <TodayContent />
    </section>
  );
}

function TodayContent(): ReactElement {
  const sessionQuery = useTodaySession();

  if (sessionQuery.isFetching || sessionQuery.isPending) {
    return (
      <p role="status" className="text-muted-foreground">
        Loading your session…
      </p>
    );
  }
  if (sessionQuery.isError) {
    return (
      <LoadError message={sessionQuery.error.message} onRetry={() => void sessionQuery.refetch()} />
    );
  }
  return (
    <div className="max-w-3xl">
      <TodaySessionCard session={sessionQuery.data} />
    </div>
  );
}
