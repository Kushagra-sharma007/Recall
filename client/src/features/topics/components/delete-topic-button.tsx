import { Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';

import { DeleteDialog } from '@/components/common/delete-dialog';
import { AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useDeleteTopic } from '../hooks/use-topic-mutations';
import type { TopicSummary } from '../types';

type DeleteTopicButtonProps = Pick<TopicSummary, 'topicId' | 'title'>;

export function DeleteTopicButton({ topicId, title }: DeleteTopicButtonProps): ReactElement {
  const deletion = useDeleteTopic();

  return (
    <DeleteDialog
      title="Delete this topic?"
      description={`“${title}” and everything saved for it will be deleted. This cannot be undone.`}
      deleteText="Delete topic"
      deletion={deletion}
      onDelete={() => {
        deletion.mutate(topicId);
      }}
      trigger={
        <AlertDialogTrigger
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'lg' }),
            'rounded-full px-4 text-destructive hover:text-destructive',
          )}
        >
          <Trash2 aria-hidden />
          Delete topic
        </AlertDialogTrigger>
      }
    />
  );
}
