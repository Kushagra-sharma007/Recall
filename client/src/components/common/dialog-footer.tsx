import type { ReactElement, ReactNode } from 'react';

import { AlertDialogFooter } from '@/components/ui/alert-dialog';

/** The buttons of a dialog, on the same colour as the rest of the dialog. */
export function DialogFooter({ children }: { children: ReactNode }): ReactElement {
  return <AlertDialogFooter className="border-t-0 bg-transparent">{children}</AlertDialogFooter>;
}
