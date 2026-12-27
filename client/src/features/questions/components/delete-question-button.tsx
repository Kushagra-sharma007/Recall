import { Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';

import { DeleteDialog } from '@/components/common/delete-dialog';
import { AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useDeleteQuestion } from '../hooks/use-delete-question';
import type { QuestionDetail } from '../types';

type DeleteQuestionButtonProps = Pick<QuestionDetail, 'questionId' | 'text'>;

export function DeleteQuestionButton({
  questionId,
  text,
}: DeleteQuestionButtonProps): ReactElement {
  const deletion = useDeleteQuestion();

  return (
    <DeleteDialog
      title="Delete this question?"
      description={`“${text}” will not come back in your sessions. This cannot be undone.`}
      deleteText="Delete question"
      deletion={deletion}
      onDelete={() => {
        deletion.mutate(questionId);
      }}
      trigger={
        <AlertDialogTrigger
          aria-label={`Delete “${text}”`}
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'icon' }),
            'rounded-full text-muted-foreground',
          )}
        >
          <Trash2 aria-hidden />
        </AlertDialogTrigger>
      }
    />
  );
}
