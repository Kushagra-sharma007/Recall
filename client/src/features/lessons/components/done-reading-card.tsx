import { ArrowRight } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';

interface DoneReadingCardProps {
  note: string;
  buttonText: string;
  onDone: () => void;
}

export function DoneReadingCard({ note, buttonText, onDone }: DoneReadingCardProps): ReactElement {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">Done reading?</p>
        <p className="text-sm text-muted-foreground">{note}</p>
      </div>
      <Button onClick={onDone} className="h-11 rounded-full px-6">
        {buttonText}
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
}
