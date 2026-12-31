import type { ReactElement, ReactNode } from 'react';
import { generatePath, useParams } from 'react-router';

import { BackLink } from '@/components/common/back-link';
import { LoadError } from '@/components/common/load-error';
import { LoadingSkeleton, SkeletonBox } from '@/components/common/loading-skeleton';
import { ROUTES } from '@/constants/routes';
import { usePageTitle } from '@/lib/use-page-title';

import { QuestionList } from '../components/question-list';
import { QuestionListSkeleton } from '../components/question-list-skeleton';
import { useTopicQuestions } from '../hooks/use-topic-questions';

/** All questions of a topic, to star, edit or delete them. */
export function TopicQuestionsPage(): ReactElement {
  const { topicId = '' } = useParams();
  usePageTitle('All questions');

  return (
    <section className="grid grid-cols-1 gap-8">
      <BackLink to={generatePath(ROUTES.TOPIC, { topicId })}>Back to the topic</BackLink>
      <TopicQuestionsContent topicId={topicId} />
    </section>
  );
}

function TopicQuestionsContent({ topicId }: { topicId: string }): ReactElement {
  const questionsQuery = useTopicQuestions(topicId);

  if (questionsQuery.isPending) {
    return <TopicQuestionsSkeleton />;
  }
  if (questionsQuery.isError) {
    return (
      <LoadError
        message={questionsQuery.error.message}
        onRetry={() => void questionsQuery.refetch()}
      />
    );
  }
  const [firstQuestion] = questionsQuery.data;
  return (
    <>
      <QuestionsHeader>
        <p className="wrap-anywhere text-muted-foreground">
          {firstQuestion?.topicTitle ?? 'This topic has no questions yet.'}
        </p>
      </QuestionsHeader>
      {firstQuestion && <QuestionList questions={questionsQuery.data} />}
    </>
  );
}

/** The title is outside the skeleton, because screen readers skip everything in it. */
function TopicQuestionsSkeleton(): ReactElement {
  return (
    <>
      <QuestionsHeader>
        <SkeletonBox className="h-6 w-56" />
      </QuestionsHeader>
      <LoadingSkeleton label="Loading the questions…">
        <QuestionListSkeleton />
      </LoadingSkeleton>
    </>
  );
}

function QuestionsHeader({ children }: { children: ReactNode }): ReactElement {
  return (
    <header className="grid grid-cols-1 gap-3">
      <h1 className="text-4xl font-semibold">All questions</h1>
      {children}
    </header>
  );
}
