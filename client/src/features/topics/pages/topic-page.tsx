import type { ReactElement } from 'react';
import { useParams } from 'react-router';

import { BackLink } from '@/components/common/back-link';
import { LoadError } from '@/components/common/load-error';
import { ROUTES } from '@/constants/routes';
import { NOT_FOUND_CODE } from '@/constants/topics';
import { useTopicQuestions } from '@/features/questions/hooks/use-topic-questions';

import { BehindScheduleCard } from '../components/behind-schedule-note';
import { ChangeTargetDateButton } from '../components/change-target-date-button';
import { DeleteTopicButton } from '../components/delete-topic-button';
import { MakePlanCard } from '../components/make-plan-card';
import { TopicBadges } from '../components/topic-badges';
import { TopicDaysCard } from '../components/topic-days-card';
import { TopicFacts } from '../components/topic-facts';
import { TopicQuestions } from '../components/topic-questions';
import { TopicSourceLink } from '../components/topic-source-link';
import { useTopic } from '../hooks/use-topics';
import type { TopicDetail } from '../types';

export function TopicPage(): ReactElement {
  const { topicId = '' } = useParams();

  return (
    <div className="grid grid-cols-1 gap-8">
      <BackLink to={ROUTES.TOPICS}>All topics</BackLink>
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
  const questionsQuery = useTopicQuestions(topic.topicId);

  return (
    <>
      <header className="grid gap-3">
        <TopicBadges mode={topic.mode} targetDate={topic.targetDate} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-semibold wrap-anywhere md:text-5xl">{topic.title}</h1>
          <div className="flex flex-wrap gap-3">
            <ChangeTargetDateButton topicId={topic.topicId} targetDate={topic.targetDate} />
            <DeleteTopicButton topicId={topic.topicId} title={topic.title} />
          </div>
        </div>
        {topic.sourceUrl && <TopicSourceLink url={topic.sourceUrl} />}
      </header>
      <TopicFacts topic={topic} questions={questionsQuery.data ?? []} />
      <BehindScheduleCard topic={topic} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <TopicDaysCard topic={topic} />
        <div className="grid grid-cols-1 gap-6">
          {topic.canBecomePlan && <MakePlanCard topic={topic} />}
          <TopicQuestions topicId={topic.topicId} questionsQuery={questionsQuery} />
        </div>
      </div>
    </>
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
