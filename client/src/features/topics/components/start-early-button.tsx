import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';

import { useOpenNextDay } from '../hooks/use-topic-plan';
import type { TopicDay } from '../types';

interface StartEarlyButtonProps {
  topicId: string;
  day: TopicDay;
}

/** For a learner who has finished today's lesson and wants to go on. */
export function StartEarlyButton({ topicId, day }: StartEarlyButtonProps): ReactElement {
  const opening = useOpenNextDay(topicId, day);

  return (
    <div className="grid basis-full gap-2 sm:basis-auto">
      <Button
        variant="outline"
        size="lg"
        disabled={opening.isPending}
        onClick={() => {
          opening.mutate();
        }}
        className="rounded-full px-5 font-semibold text-foreground"
      >
        {opening.isPending ? 'Opening…' : `Start Day ${day.dayNumber} now`}
      </Button>
      {opening.error && <FormAlert message={opening.error.message} />}
    </div>
  );
}
