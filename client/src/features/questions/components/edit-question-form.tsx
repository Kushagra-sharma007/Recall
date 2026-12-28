import type { ReactElement, ReactNode, SubmitEvent } from 'react';

import { DialogFooter } from '@/components/common/dialog-footer';
import { AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';
import type { ApiError } from '@/lib/api-error';

interface EditQuestionFormProps {
  editing: { isPending: boolean; error: ApiError | null };
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => Promise<void>;
  /** The fields of the question. */
  children: ReactNode;
}

/** What the edit forms of both question types have in common. */
export function EditQuestionForm({
  editing: { isPending, error },
  onSubmit,
  children,
}: EditQuestionFormProps): ReactElement {
  return (
    <form
      noValidate
      className="grid grid-cols-1 gap-4"
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      {children}
      {error && <FormAlert message={error.message} />}
      <DialogFooter>
        <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </DialogFooter>
    </form>
  );
}
