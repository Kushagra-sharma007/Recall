import { Brain } from 'lucide-react';
import type { ReactElement } from 'react';

export function RecallLogo(): ReactElement {
  return (
    <div className="flex items-center gap-2 font-heading font-semibold">
      <span
        className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground"
        aria-hidden="true"
      >
        <Brain className="size-4" />
      </span>
      Recall
    </div>
  );
}
