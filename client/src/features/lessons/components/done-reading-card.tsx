import { ArrowRight } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';

export function DoneReadingCard({ onDone }: { onDone: () => void }): ReactElement {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">Done reading?</p>
        <p className="text-sm text-muted-foreground">
          The key points will be hidden while you write what you remember.
        </p>
      </div>
      <Button onClick={onDone} className="h-11 rounded-full px-6">
        I&apos;ve read it
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
}
