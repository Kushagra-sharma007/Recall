import type { ReactElement } from 'react';
import { generatePath, Link } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import type { ExistingTopic } from '@/features/topics/types';
import { cn } from '@/lib/utils';

import { RecallReply } from './recall-reply';

interface ExistingTopicReplyProps {
  topic: ExistingTopic;
  onCreateAnyway: () => void;
}

export function ExistingTopicReply({
  topic: { topicId, title },
  onCreateAnyway,
}: ExistingTopicReplyProps): ReactElement {
  return (
    <div className="grid grid-cols-1 gap-4">
      <RecallReply message={`You already have “${title}”. Do you want to go on with it?`} />
      <div className="flex flex-wrap gap-3 pl-12">
        <Link
          to={generatePath(ROUTES.TOPIC, { topicId })}
          className={cn(buttonVariants({ size: 'lg' }), 'rounded-full px-5 font-semibold')}
        >
          Open it
        </Link>
        <Button variant="outline" size="lg" onClick={onCreateAnyway} className="rounded-full px-5">
          Create a new one
        </Button>
      </div>
    </div>
  );
}
