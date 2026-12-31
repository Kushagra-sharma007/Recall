import { type ReactElement, useState } from 'react';

import { LoadError } from '@/components/common/load-error';
import { LoadingSkeleton, SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { LOADING_COUNT } from '@/constants/loading';
import { usePageTitle } from '@/lib/use-page-title';

import { QuestionList } from '../components/question-list';
import { QuestionListSkeleton } from '../components/question-list-skeleton';
import { TopicFilter } from '../components/topic-filter';
import { useStarredQuestions } from '../hooks/use-starred-questions';
import type { QuestionDetail } from '../types';

export function StarredPage(): ReactElement {
  usePageTitle('Starred questions');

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
    return <StarredSkeleton />;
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

function StarredSkeleton(): ReactElement {
  return (
    <LoadingSkeleton label="Loading your starred questions…" className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap gap-2">
        <SkeletonRepeat count={LOADING_COUNT.FILTER_CHOICES}>
          <SkeletonBox className="h-9.5 w-32 rounded-full" />
        </SkeletonRepeat>
      </div>
      <QuestionListSkeleton />
    </LoadingSkeleton>
  );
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
      <QuestionList questions={isTopicShown ? topicQuestions : questions} />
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
