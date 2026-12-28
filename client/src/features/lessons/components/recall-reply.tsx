import type { ReactElement } from 'react';

import { RecallMark } from '@/components/common/recall-logo';

export function RecallReply({ message }: { message: string }): ReactElement {
  return (
    <div role="status" className="flex items-start gap-4">
      <RecallMark />
      <p className="min-w-0 pt-0.5 text-lg wrap-anywhere">{message}</p>
    </div>
  );
}
