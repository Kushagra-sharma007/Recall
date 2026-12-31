import type { ReactElement } from 'react';

import { TOPIC_MODE } from '@/constants/topics';
import { formatDayAndMonth } from '@/lib/calendar-date';

import type { TopicAnalysis } from '../types';

interface SummaryItem {
  label: string;
  value: string | number;
}

export function TopicSummaryCard({ analysis }: { analysis: TopicAnalysis }): ReactElement {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl border bg-card p-6">
      {listSummaryItems(analysis).map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="font-heading text-3xl font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function listSummaryItems(analysis: TopicAnalysis): SummaryItem[] {
  if (analysis.suggestedMode === TOPIC_MODE.SINGLE_LESSON) {
    return [{ label: 'lesson', value: 1 }];
  }
  return [
    { label: 'days', value: analysis.suggestedDays },
    { label: 'minutes a day', value: `Up to ${analysis.minutesPerDay}` },
    { label: 'finishes on', value: formatDayAndMonth(analysis.endDate) },
  ];
}
