import { Trash2 } from 'lucide-react';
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
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';
import { cn } from '@/lib/utils';

import { useDeleteTopic } from '../hooks/use-topic-mutations';
import type { TopicSummary } from '../types';

type DeleteTopicButtonProps = Pick<TopicSummary, 'topicId' | 'title'>;

export function DeleteTopicButton({ topicId, title }: DeleteTopicButtonProps): ReactElement {
  const deletion = useDeleteTopic();

  function clearOldError(): void {
    if (deletion.isError) {
      deletion.reset();
    }
  }

  return (
    <AlertDialog onOpenChange={clearOldError}>
      <AlertDialogTrigger
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'lg' }),
          'rounded-full px-4 text-destructive hover:text-destructive',
        )}
      >
        <Trash2 aria-hidden />
        Delete topic
      </AlertDialogTrigger>
      <DeleteTopicDialog
        title={title}
        errorMessage={deletion.error?.message}
        isDeleting={deletion.isPending}
        onDelete={() => {
          deletion.mutate(topicId);
        }}
      />
    </AlertDialog>
  );
}

interface DeleteTopicDialogProps {
  title: string;
  errorMessage: string | undefined;
  isDeleting: boolean;
  onDelete: () => void;
}

function DeleteTopicDialog({
  title,
  errorMessage,
  isDeleting,
  onDelete,
}: DeleteTopicDialogProps): ReactElement {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete this topic?</AlertDialogTitle>
        <AlertDialogDescription className="wrap-anywhere">
          “{title}” and everything saved for it will be deleted. This cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      {errorMessage && <FormAlert message={errorMessage} />}
      <AlertDialogFooter>
        <AlertDialogCancel disabled={isDeleting}>Keep it</AlertDialogCancel>
        <AlertDialogAction variant="destructive" disabled={isDeleting} onClick={onDelete}>
          Delete topic
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
