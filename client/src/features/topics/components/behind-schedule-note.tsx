import { CircleAlert } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';
import { formatDayAndMonth } from '@/lib/calendar-date';

import { useUpdateTopic } from '../hooks/use-topic-plan';
import type { TopicDetail } from '../types';

interface BehindScheduleNoteProps {
  topic: Pick<TopicDetail, 'targetDate' | 'minutesPerDayNeeded'>;
  /** What the learner can do about it. */
  children?: ReactNode;
}

/** Shown only when the rest of the plan would end after the target date. */
export function BehindScheduleNote({
  topic: { targetDate, minutesPerDayNeeded },
  children,
}: BehindScheduleNoteProps): ReactElement | null {
  if (!targetDate || !minutesPerDayNeeded) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary-soft px-4 py-3 text-sm text-primary">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">
        Behind schedule. Study {minutesPerDayNeeded} minutes a day to finish by{' '}
        {formatDayAndMonth(targetDate)}.
      </p>
      {children}
    </div>
  );
}

/** The note with a button that changes the plan. */
export function BehindScheduleCard({ topic }: { topic: TopicDetail }): ReactElement | null {
  const update = useUpdateTopic(topic.topicId);
  const { minutesPerDayNeeded } = topic;

  if (!minutesPerDayNeeded) {
    return null;
  }
  return (
    <div className="grid grid-cols-1 gap-3">
      <BehindScheduleNote topic={topic}>
        <Button
          size="lg"
          disabled={update.isPending}
          onClick={() => {
            update.mutate({ minutesPerDay: minutesPerDayNeeded });
          }}
          className="rounded-full px-4 font-semibold"
        >
          {update.isPending ? 'Changing the plan…' : `Study ${minutesPerDayNeeded} min a day`}
        </Button>
      </BehindScheduleNote>
      {update.error && <FormAlert message={update.error.message} />}
    </div>
  );
}
