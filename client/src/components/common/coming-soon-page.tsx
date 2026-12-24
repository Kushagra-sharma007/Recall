import type { ReactElement } from 'react';

interface ComingSoonPageProps {
  title: string;
}

export function ComingSoonPage({ title }: ComingSoonPageProps): ReactElement {
  return (
    <section>
      <h1 className="text-4xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted-foreground">This page is coming soon.</p>
    </section>
  );
}
