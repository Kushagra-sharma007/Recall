import type { ReactElement } from 'react';

import { GREETING_START_HOUR } from '@/constants/dashboard';
import { formatLongDay } from '@/lib/calendar-date';

import type { Dashboard } from '../types';

type DashboardHeaderProps = Pick<Dashboard, 'name' | 'today' | 'topics'>;

export function DashboardHeader({ name, today, topics }: DashboardHeaderProps): ReactElement {
  const dueCount = topics.reduce((total, topic) => total + topic.dueCount, 0);

  return (
    <header className="grid gap-3">
      <h1 className="text-4xl font-semibold wrap-anywhere">
        {getGreeting(new Date().getHours())}, {name}
      </h1>
      <p className="text-muted-foreground">
        {formatLongDay(today)}. {getDueText(dueCount)}
      </p>
    </header>
  );
}

function getGreeting(hour: number): string {
  if (hour >= GREETING_START_HOUR.EVENING) {
    return 'Good evening';
  }
  return hour >= GREETING_START_HOUR.AFTERNOON ? 'Good afternoon' : 'Good morning';
}

function getDueText(dueCount: number): string {
  if (dueCount === 0) {
    return 'No questions are due.';
  }
  return dueCount === 1 ? '1 question is due.' : `${dueCount} questions are due.`;
}
