import type { ReactElement } from 'react';

import { CardHeader, CardLink } from '@/components/common/card-header';
import { ROUTES } from '@/constants/routes';

import { getTopicsToShow } from '../topics-to-show';
import type { DashboardTopic } from '../types';
import { DashboardTopicRow } from './dashboard-topic-row';

export function DashboardTopics({ topics }: { topics: readonly DashboardTopic[] }): ReactElement {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <div className="grid gap-4 p-6">
        <CardHeader title="Your topics">
          {topics.length > 0 && <CardLink to={ROUTES.TOPICS}>View all {topics.length}</CardLink>}
        </CardHeader>
        {topics.length === 0 && (
          <p className="text-muted-foreground">
            The topics you add appear here, with how much of them you still remember.
          </p>
        )}
      </div>
      <ul className="divide-y border-t empty:hidden">
        {getTopicsToShow(topics).map((topic) => (
          <li key={topic.topicId}>
            <DashboardTopicRow topic={topic} />
          </li>
        ))}
      </ul>
    </section>
  );
}
