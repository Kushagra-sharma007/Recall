import type { ReactElement } from 'react';

import { LoadError } from '@/components/common/load-error';
import { usePageTitle } from '@/lib/use-page-title';

import { FirstTopicCard } from '../components/first-topic-card';
import { TopicCard } from '../components/topic-card';
import { TopicsSkeleton } from '../components/topics-skeleton';
import { useTopics } from '../hooks/use-topics';

export function TopicsPage(): ReactElement {
  usePageTitle('Topics');

  return (
    <section className="grid grid-cols-1 gap-8">
      <h1 className="text-4xl font-semibold">Topics</h1>
      <TopicsContent />
    </section>
  );
}

function TopicsContent(): ReactElement {
  const topicsQuery = useTopics();

  if (topicsQuery.isPending) {
    return <TopicsSkeleton />;
  }
  if (topicsQuery.isError) {
    return (
      <LoadError message={topicsQuery.error.message} onRetry={() => void topicsQuery.refetch()} />
    );
  }
  if (topicsQuery.data.length === 0) {
    return <FirstTopicCard />;
  }
  return (
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {topicsQuery.data.map((topic) => (
        <li key={topic.topicId}>
          <TopicCard topic={topic} />
        </li>
      ))}
    </ul>
  );
}
