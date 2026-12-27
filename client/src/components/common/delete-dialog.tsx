import type { ReactElement } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { FormAlert } from '@/features/auth/components/form-alert';
import type { ApiError } from '@/lib/api-error';

interface DeleteDialogProps {
  /** An AlertDialogTrigger, the button that opens the dialog. */
  trigger: ReactElement;
  title: string;
  description: string;
  deleteText: string;
  deletion: { isPending: boolean; error: ApiError | null; reset: () => void };
  onDelete: () => void;
}

/** Asks before something is deleted. It stays open with the message when deleting fails. */
export function DeleteDialog({
  trigger,
  title,
  description,
  deleteText,
  deletion: { isPending, error, reset },
  onDelete,
}: DeleteDialogProps): ReactElement {
  function clearOldError(): void {
    if (error) {
      reset();
    }
  }

  return (
    <AlertDialog onOpenChange={clearOldError}>
      {trigger}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && <FormAlert message={error.message} />}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Keep it</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={onDelete}>
            {deleteText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
