import type { ReactElement } from 'react';

import { WEEKDAY_LABELS } from '@/constants/dashboard';
import { formatFullDate } from '@/lib/calendar-date';
import { cn } from '@/lib/utils';

import { type CalendarDay, getCalendarDays, getMonthLabels } from '../activity-calendar';
import { getActivityColor } from '../activity-colors';
import type { Dashboard } from '../types';

type ActivityCalendarProps = Pick<Dashboard, 'activity' | 'today'>;

export function ActivityCalendar({ activity, today }: ActivityCalendarProps): ReactElement {
  const days = getCalendarDays(activity, today);

  return (
    <div ref={scrollToToday} className="overflow-x-auto pb-1">
      <div
        role="img"
        aria-label="A calendar with the activity of every day"
        className="grid min-w-3xl grid-cols-[1.75rem_repeat(53,minmax(0,1fr))] gap-1 text-xs leading-none text-muted-foreground"
      >
        {getMonthLabels(days).map(({ name, column }) => (
          <span key={column} className="w-0 pb-1" style={getGridPosition(column, 0)}>
            {name}
          </span>
        ))}
        {WEEKDAY_LABELS.map(({ name, row }) => (
          <span key={name} className="self-center" style={getGridPosition(0, row)}>
            {name}
          </span>
        ))}
        {days.map((day) => (
          <DayCell key={day.date} day={day} isToday={day.date === today} />
        ))}
      </div>
    </div>
  );
}

/** On a phone the calendar is wider than the screen, and the last days matter most. */
function scrollToToday(calendar: HTMLDivElement | null): void {
  calendar?.scrollTo({ left: calendar.scrollWidth });
}

function DayCell({ day, isToday }: { day: CalendarDay; isToday: boolean }): ReactElement {
  const { date, count, column, row } = day;

  return (
    <span
      title={`${formatFullDate(date)}: ${count}`}
      style={getGridPosition(column, row)}
      className={cn(
        'aspect-square rounded-sm',
        getActivityColor(count),
        isToday && 'border border-primary',
      )}
    />
  );
}

/** The names of the months and weekdays are in column and row 0. A CSS grid starts at 1. */
function getGridPosition(column: number, row: number): { gridColumn: number; gridRow: number } {
  return { gridColumn: column + 1, gridRow: row + 1 };
}
