import { ArrowRight, Globe } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';

interface SetupFooterProps {
  timeZone: string;
  isSaving: boolean;
  onSave: () => void;
  onSkip: () => void;
}

export function SetupFooter({
  timeZone,
  isSaving,
  onSave,
  onSkip,
}: SetupFooterProps): ReactElement {
  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Globe className="size-4" aria-hidden="true" />
        Time zone: {timeZone}, from your browser
      </p>
      <div className="flex items-center gap-4">
        <Button
          variant="link"
          className="text-muted-foreground"
          disabled={isSaving}
          onClick={onSkip}
        >
          Skip for now
        </Button>
        <Button size="lg" className="rounded-full px-6" disabled={isSaving} onClick={onSave}>
          {isSaving ? 'Saving…' : 'Save and continue'}
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}
