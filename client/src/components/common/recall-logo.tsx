import { Brain } from 'lucide-react';
import type { ReactElement } from 'react';

export function RecallLogo(): ReactElement {
  return (
    <div className="flex items-center gap-2.5 font-heading text-lg font-semibold">
      <RecallMark />
      Recall
    </div>
  );
}

export function RecallMark(): ReactElement {
  return (
    <span
      className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"
      aria-hidden="true"
    >
      <Brain className="size-5" />
    </span>
  );
}
