import { type ReactElement, useState } from 'react';

import { LoadError } from '@/components/common/load-error';

import { QuestionRow } from '../components/question-row';
import { TopicFilter } from '../components/topic-filter';
import { useStarredQuestions } from '../hooks/use-starred-questions';
import type { QuestionDetail } from '../types';

export function StarredPage(): ReactElement {
  return (
    <section className="grid grid-cols-1 gap-8">
      <header className="grid gap-3">
        <h1 className="text-4xl font-semibold">Starred questions</h1>
        <p className="text-muted-foreground">
          Questions you starred get priority in your daily session.
        </p>
      </header>
      <StarredContent />
    </section>
  );
}

function StarredContent(): ReactElement {
  const starredQuery = useStarredQuestions();

  if (starredQuery.isPending) {
    return (
      <p role="status" className="text-muted-foreground">
        Loading your starred questions…
      </p>
    );
  }
  if (starredQuery.isError) {
    return (
      <LoadError message={starredQuery.error.message} onRetry={() => void starredQuery.refetch()} />
    );
  }
  if (starredQuery.data.length === 0) {
    return <NoStarredQuestions />;
  }
  return <StarredQuestions questions={starredQuery.data} />;
}

function StarredQuestions({ questions }: { questions: readonly QuestionDetail[] }): ReactElement {
  const [chosenTopicId, setChosenTopicId] = useState<string>();
  const topicQuestions = questions.filter(({ topicId }) => topicId === chosenTopicId);
  // The last question of the chosen topic can be deleted, then all topics are shown again.
  const isTopicShown = topicQuestions.length > 0;

  return (
    <div className="grid grid-cols-1 gap-5">
      <TopicFilter
        questions={questions}
        selectedTopicId={isTopicShown ? chosenTopicId : undefined}
        onSelect={setChosenTopicId}
      />
      <ul className="rounded-3xl border bg-card">
        {(isTopicShown ? topicQuestions : questions).map((question) => (
          <QuestionRow key={question.questionId} question={question} />
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        Tip: star any question during a session with the star button.
      </p>
    </div>
  );
}

function NoStarredQuestions(): ReactElement {
  return (
    <div className="grid justify-items-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center">
      <h2 className="text-xl font-semibold">No starred questions yet</h2>
      <p className="text-muted-foreground">
        Press the star button on a question during a session, and it appears here.
      </p>
    </div>
  );
}
