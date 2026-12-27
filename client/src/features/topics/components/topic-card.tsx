import type { ReactElement } from 'react';
import { generatePath, Link } from 'react-router';

import { ROUTES } from '@/constants/routes';

import { getProgressText } from '../progress-text';
import type { TopicSummary } from '../types';
import { ProgressBar } from './progress-bar';
import { TopicBadges } from './topic-badges';

export function TopicCard({ topic }: { topic: TopicSummary }): ReactElement {
  const { topicId, title, mode, targetDate, completedDays, totalDays } = topic;

  return (
    <Link
      to={generatePath(ROUTES.TOPIC, { topicId })}
      className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-6 transition-colors hover:border-primary/40"
    >
      <TopicBadges mode={mode} targetDate={targetDate} />
      <h2 className="text-xl font-semibold wrap-anywhere">{title}</h2>
      <div className="mt-auto grid gap-2">
        <p className="text-sm text-muted-foreground">{getProgressText(topic)}</p>
        <ProgressBar completedDays={completedDays} totalDays={totalDays} />
      </div>
    </Link>
  );
}
