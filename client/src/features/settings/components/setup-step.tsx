import type { ReactElement, ReactNode } from 'react';

interface SetupStepProps {
  stepNumber: number;
  title: string;
  description: string;
  children: ReactNode;
}

export function SetupStep({
  stepNumber,
  title,
  description,
  children,
}: SetupStepProps): ReactElement {
  return (
    <section className="flex gap-4 rounded-2xl border bg-card/80 p-5 backdrop-blur md:gap-6 md:p-8">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold">
        {stepNumber}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-5">{children}</div>
      </div>
    </section>
  );
}
