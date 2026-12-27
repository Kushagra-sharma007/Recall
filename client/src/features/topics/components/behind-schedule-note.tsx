import { CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';

import { formatDayAndMonth } from '@/lib/calendar-date';

import type { TopicDetail } from '../types';

interface BehindScheduleNoteProps {
  topic: Pick<TopicDetail, 'targetDate' | 'minutesPerDayNeeded'>;
}

/** Shown only when the rest of the plan would end after the target date. */
export function BehindScheduleNote({
  topic: { targetDate, minutesPerDayNeeded },
}: BehindScheduleNoteProps): ReactElement | null {
  if (!targetDate || !minutesPerDayNeeded) {
    return null;
  }
  return (
    <p className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary-soft px-4 py-3 text-sm text-primary">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      Behind schedule. Study {minutesPerDayNeeded} minutes a day to finish by{' '}
      {formatDayAndMonth(targetDate)}.
    </p>
  );
}
