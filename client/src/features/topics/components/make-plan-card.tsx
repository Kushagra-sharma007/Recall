import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';

import { useMakePlan } from '../hooks/use-topic-plan';
import type { TopicDetail } from '../types';

/** For a single lesson with more than one part. */
export function MakePlanCard({ topic }: { topic: TopicDetail }): ReactElement {
  const plan = useMakePlan(topic.topicId);
  const isStudied = topic.completedDays > 0;

  return (
    <section className="grid grid-cols-1 gap-4 rounded-2xl border bg-card p-6 md:p-8">
      <div className="grid gap-2">
        <h2 className="text-xl font-semibold">Want to go deeper?</h2>
        <p className="text-sm text-muted-foreground">
          Study the parts of this topic one by one, with a lesson on each day.{' '}
          {isStudied
            ? 'The lesson you finished and its questions stay.'
            : 'The plan replaces this lesson.'}
        </p>
      </div>
      {plan.error && <FormAlert message={plan.error.message} />}
      <Button
        variant="outline"
        disabled={plan.isPending}
        onClick={() => {
          plan.mutate();
        }}
        className="h-11 rounded-full"
      >
        {plan.isPending ? 'Making your plan…' : 'Make it a plan'}
      </Button>
    </section>
  );
}
