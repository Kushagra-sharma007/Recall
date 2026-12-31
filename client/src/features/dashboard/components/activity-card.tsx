import type { ReactElement } from 'react';

import { CardHeader } from '@/components/common/card-header';

import { ACTIVITY_COLORS } from '../activity-colors';
import type { Dashboard } from '../types';
import { ActivityCalendar } from './activity-calendar';

type ActivityCardProps = Pick<Dashboard, 'activity' | 'today'>;

/** What the learner did on each day of the last year. */
export function ActivityCard({ activity, today }: ActivityCardProps): ReactElement {
  const total = activity.reduce((sum, { count }) => sum + count, 0);

  return (
    <section className="grid grid-cols-1 gap-5 rounded-2xl border bg-card p-6">
      <CardHeader title="Activity">
        <p className="text-sm text-muted-foreground">
          {total === 1 ? '1 review or lesson' : `${total} reviews and lessons`} in the last year
        </p>
      </CardHeader>
      <ActivityCalendar activity={activity} today={today} />
      <div
        aria-hidden
        className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground"
      >
        Less
        {ACTIVITY_COLORS.map((color) => (
          <span key={color} className={`size-3 rounded-sm ${color}`} />
        ))}
        More
      </div>
    </section>
  );
}
