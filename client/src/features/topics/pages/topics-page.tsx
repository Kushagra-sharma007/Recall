import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { LoadError } from '@/components/common/load-error';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

import { TopicCard } from '../components/topic-card';
import { useTopics } from '../hooks/use-topics';

export function TopicsPage(): ReactElement {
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
    return (
      <p role="status" className="text-muted-foreground">
        Loading your topics…
      </p>
    );
  }
  if (topicsQuery.isError) {
    return (
      <LoadError message={topicsQuery.error.message} onRetry={() => void topicsQuery.refetch()} />
    );
  }
  if (topicsQuery.data.length === 0) {
    return <NoTopics />;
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

function NoTopics(): ReactElement {
  return (
    <div className="grid justify-items-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center">
      <h2 className="text-xl font-semibold">No topics yet</h2>
      <p className="text-muted-foreground">
        Add something you want to learn, and Recall turns it into a plan.
      </p>
      <Link
        to={ROUTES.ADD_TOPIC}
        className={cn(buttonVariants({ size: 'lg' }), 'mt-3 rounded-full px-6')}
      >
        Add your first topic
      </Link>
    </div>
  );
}
