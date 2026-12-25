import type { ReactElement } from 'react';

import { TOPIC_MODE } from '@/constants/topics';

import type { TopicAnalysis } from '../types';

interface OutlineRow {
  label: string;
  titles: string[];
  minutes: number;
}

/** What the learner will study: one row per day for a plan, one per part for a single lesson. */
export function TopicOutlineCard({ analysis }: { analysis: TopicAnalysis }): ReactElement {
  const isPlan = analysis.suggestedMode === TOPIC_MODE.PLAN;

  return (
    <section className="rounded-2xl border bg-card p-6 md:p-8">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b pb-4">
        <h2 className="text-2xl font-semibold">{isPlan ? 'Day by day' : 'What it covers'}</h2>
        {isPlan && <p className="text-sm text-muted-foreground">One new day unlocks each day</p>}
      </header>
      <ol className="divide-y">
        {(isPlan ? listDays(analysis) : listParts(analysis)).map((row) => (
          <OutlineItem key={row.label} row={row} />
        ))}
      </ol>
    </section>
  );
}

function OutlineItem({ row }: { row: OutlineRow }): ReactElement {
  return (
    <li className="flex gap-4 py-4">
      <span className="w-14 shrink-0 text-sm/6 font-semibold text-muted-foreground">
        {row.label}
      </span>
      <span className="grid min-w-0 flex-1 gap-1">
        {row.titles.map((title) => (
          <span key={title}>{title}</span>
        ))}
      </span>
      <span className="shrink-0 text-sm/6 text-muted-foreground">{row.minutes} min</span>
    </li>
  );
}

function listDays({ days }: TopicAnalysis): OutlineRow[] {
  return days.map((day) => ({
    label: `Day ${day.dayNumber}`,
    titles: day.subtopics.map((subtopic) => subtopic.title),
    minutes: day.minutes,
  }));
}

function listParts({ subtopics }: TopicAnalysis): OutlineRow[] {
  return subtopics.map((subtopic, index) => ({
    label: `Part ${index + 1}`,
    titles: [subtopic.title],
    minutes: subtopic.minutes,
  }));
}
