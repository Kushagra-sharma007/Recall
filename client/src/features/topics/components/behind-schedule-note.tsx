import { CircleAlert } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';
import { formatDayAndMonth } from '@/lib/calendar-date';

import { useUpdateTopic } from '../hooks/use-topic-plan';
import type { TopicDetail } from '../types';

type PlanDelay = Pick<TopicDetail, 'targetDate' | 'minutesPerDayNeeded' | 'lateOpenDate'>;

interface BehindScheduleNoteProps {
  topic: PlanDelay;
  /** What the learner can do about it. */
  children?: ReactNode;
}

/** Shown only when the rest of the plan would end after the target date. */
export function BehindScheduleNote({
  topic,
  children,
}: BehindScheduleNoteProps): ReactElement | null {
  const delayText = getDelayText(topic);

  if (delayText === undefined) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary-soft px-4 py-3 text-sm text-primary">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">{delayText}</p>
      {children}
    </div>
  );
}

function getDelayText(topic: PlanDelay): string | undefined {
  const { targetDate, minutesPerDayNeeded, lateOpenDate } = topic;
  if (lateOpenDate) {
    return `The next day opens on ${formatDayAndMonth(lateOpenDate)}, after your target date. Choose a later date to finish the plan.`;
  }
  if (targetDate && minutesPerDayNeeded) {
    return `Behind schedule. Study ${minutesPerDayNeeded} minutes a day to finish by ${formatDayAndMonth(targetDate)}.`;
  }
  return undefined;
}

/** The note with a button that changes the plan, when a faster pace helps. */
export function BehindScheduleCard({ topic }: { topic: TopicDetail }): ReactElement {
  const update = useUpdateTopic(topic.topicId);
  const { minutesPerDayNeeded } = topic;

  if (!minutesPerDayNeeded) {
    return <BehindScheduleNote topic={topic} />;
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
