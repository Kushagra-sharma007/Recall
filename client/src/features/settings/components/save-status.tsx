import { Check } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface SaveStatusProps {
  isSaving: boolean;
  hasFailed: boolean;
}

export function SaveStatus({ isSaving, hasFailed }: SaveStatusProps): ReactElement {
  if (isSaving) {
    return <StatusLine>Saving…</StatusLine>;
  }
  if (hasFailed) {
    return (
      <StatusLine className="text-destructive">
        Could not save your change. Please try again.
      </StatusLine>
    );
  }
  return (
    <StatusLine>
      <Check className="size-4 text-strong" aria-hidden="true" />
      Changes save automatically
    </StatusLine>
  );
}

function StatusLine({
  className = 'text-muted-foreground',
  children,
}: {
  className?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <p role="status" className={cn('mt-6 flex items-center justify-end gap-2 text-sm', className)}>
      {children}
    </p>
  );
}
