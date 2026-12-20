import type { ReactElement } from 'react';

export function TodayPage(): ReactElement {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-semibold">Today</h1>
      <p className="mt-2 text-muted-foreground">No topics yet.</p>
    </main>
  );
}
