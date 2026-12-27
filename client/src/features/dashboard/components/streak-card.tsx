import { Flame } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

import { getThisWeek, type WeekDay } from '../activity-calendar';
import type { Dashboard } from '../types';

type StreakCardProps = Pick<Dashboard, 'streak' | 'activity' | 'today'>;

export function StreakCard({ streak, activity, today }: StreakCardProps): ReactElement {
  const week = getThisWeek(activity, today);
  const isTodayStudied = week.some(({ date, isStudied }) => date === today && isStudied);

  return (
    <section className="grid grid-cols-1 gap-6 rounded-2xl border bg-card p-6">
      <div className="flex items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
          <Flame className="size-5" aria-hidden />
        </span>
        <div className="grid gap-1">
          <h2 className="text-2xl font-semibold">
            {streak > 0 ? `${streak}-day streak` : 'No streak yet'}
          </h2>
          <p className="text-sm text-muted-foreground">{getStreakTip(streak, isTodayStudied)}</p>
        </div>
      </div>
      <ol className="flex justify-between">
        {week.map((day) => (
          <WeekDot key={day.date} day={day} isToday={day.date === today} />
        ))}
      </ol>
    </section>
  );
}

function getStreakTip(streak: number, isTodayStudied: boolean): string {
  if (isTodayStudied) {
    return 'You studied today. Come back tomorrow.';
  }
  return streak > 0 ? 'Study today to keep it going.' : 'Study today to start one.';
}

function WeekDot({ day, isToday }: { day: WeekDay; isToday: boolean }): ReactElement {
  const { letter, isStudied } = day;

  return (
    <li className="grid justify-items-center gap-2 text-xs text-muted-foreground">
      <span
        aria-hidden
        className={cn(
          'size-6 rounded-full',
          isStudied ? 'bg-primary' : 'bg-secondary',
          isToday && !isStudied && 'border-2 border-dashed border-primary bg-transparent',
        )}
      />
      <span aria-hidden>{letter}</span>
      <span className="sr-only">
        {day.date}: {isStudied ? 'studied' : 'not studied'}
      </span>
    </li>
  );
}
