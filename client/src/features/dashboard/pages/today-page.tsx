import type { ReactElement } from 'react';

export function TodayPage(): ReactElement {
  return (
    <section>
      <h1 className="text-4xl font-semibold">Today</h1>
      <p className="mt-2 text-muted-foreground">No topics yet.</p>
    </section>
  );
}
