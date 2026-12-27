import { ArrowLeft } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link, useParams } from 'react-router';

import { LoadError } from '@/components/common/load-error';
import { ROUTES } from '@/constants/routes';
import { NOT_FOUND_CODE, TOPIC_MODE } from '@/constants/topics';

import { DeleteTopicButton } from '../components/delete-topic-button';
import { ProgressBar } from '../components/progress-bar';
import { TopicBadges } from '../components/topic-badges';
import { TopicDaysCard } from '../components/topic-days-card';
import { useTopic } from '../hooks/use-topics';
import { getProgressText } from '../progress-text';
import type { TopicDetail } from '../types';

export function TopicPage(): ReactElement {
  const { topicId = '' } = useParams();

  return (
    <div className="grid grid-cols-1 gap-8">
      <Link
        to={ROUTES.TOPICS}
        className="flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All topics
      </Link>
      <TopicContent topicId={topicId} />
    </div>
  );
}

function TopicContent({ topicId }: { topicId: string }): ReactElement {
  const topicQuery = useTopic(topicId);

  if (topicQuery.isPending) {
    return (
      <p role="status" className="text-muted-foreground">
        Loading the topic…
      </p>
    );
  }
  if (topicQuery.isError) {
    return topicQuery.error.code === NOT_FOUND_CODE ? (
      <TopicNotFound />
    ) : (
      <LoadError message={topicQuery.error.message} onRetry={() => void topicQuery.refetch()} />
    );
  }
  return <LoadedTopic topic={topicQuery.data} />;
}

function LoadedTopic({ topic }: { topic: TopicDetail }): ReactElement {
  return (
    <>
      <header className="grid gap-3">
        <TopicBadges mode={topic.mode} targetDate={topic.targetDate} />
        <h1 className="text-4xl font-semibold wrap-anywhere md:text-5xl">{topic.title}</h1>
      </header>
      {topic.mode === TOPIC_MODE.PLAN && <PlanProgressCard topic={topic} />}
      <TopicDaysCard topic={topic} />
      <div className="justify-self-center">
        <DeleteTopicButton topicId={topic.topicId} title={topic.title} />
      </div>
    </>
  );
}

function PlanProgressCard({ topic }: { topic: TopicDetail }): ReactElement {
  return (
    <section className="grid gap-3 rounded-2xl border bg-card p-6 md:px-8">
      <h2 className="font-sans text-sm text-muted-foreground">Plan progress</h2>
      <p className="font-heading text-3xl font-semibold">{getProgressText(topic)}</p>
      <ProgressBar completedDays={topic.completedDays} totalDays={topic.totalDays} />
    </section>
  );
}

function TopicNotFound(): ReactElement {
  return (
    <div>
      <h1 className="text-2xl font-semibold">This topic doesn't exist</h1>
      <p className="mt-2 text-muted-foreground">It may have been deleted, or the link is wrong.</p>
    </div>
  );
}
