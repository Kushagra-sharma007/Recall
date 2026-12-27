import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';

interface LoadErrorProps {
  message: string;
  onRetry: () => void;
}

/** Shown when a page could not load its data. */
export function LoadError({ message, onRetry }: LoadErrorProps): ReactElement {
  return (
    <div className="grid max-w-md gap-4">
      <FormAlert message={message} />
      <Button variant="outline" className="w-fit rounded-full" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
