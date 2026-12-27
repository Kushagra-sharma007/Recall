import type { ReactElement } from 'react';
import { generatePath, useParams } from 'react-router';

import { BackLink } from '@/components/common/back-link';
import { LoadError } from '@/components/common/load-error';
import { ROUTES } from '@/constants/routes';

import { QuestionList } from '../components/question-list';
import { useTopicQuestions } from '../hooks/use-topic-questions';

/** All questions of a topic, to star, edit or delete them. */
export function TopicQuestionsPage(): ReactElement {
  const { topicId = '' } = useParams();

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
    return (
      <p role="status" className="text-muted-foreground">
        Loading the questions…
      </p>
    );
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
      <header className="grid gap-3">
        <h1 className="text-4xl font-semibold">All questions</h1>
        <p className="wrap-anywhere text-muted-foreground">
          {firstQuestion?.topicTitle ?? 'This topic has no questions yet.'}
        </p>
      </header>
      {firstQuestion && <QuestionList questions={questionsQuery.data} />}
    </>
  );
}
