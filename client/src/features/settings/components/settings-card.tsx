import type { ReactElement, ReactNode } from 'react';

interface SettingsCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function SettingsCard({ title, description, children }: SettingsCardProps): ReactElement {
  return (
    <section className="grid gap-5 rounded-2xl border bg-card/80 p-6 md:grid-cols-[2fr_3fr] md:gap-8 md:p-8">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
