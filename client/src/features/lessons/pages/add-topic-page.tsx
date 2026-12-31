import type { ReactElement } from 'react';
import { useLocation } from 'react-router';

import { TRY_ANOTHER_TOPIC_CODES } from '@/constants/lessons';
import { FormAlert } from '@/features/auth/components/form-alert';
import { TopicPreview } from '@/features/topics/components/topic-preview';
import { useAddTopic } from '@/features/topics/hooks/use-add-topic';
import type { ApiError } from '@/lib/api-error';
import { usePageTitle } from '@/lib/use-page-title';

import { ExistingTopicReply } from '../components/existing-topic-reply';
import { InputKindCards } from '../components/input-kind-cards';
import { RecallReply } from '../components/recall-reply';
import { TopicSearchBox } from '../components/topic-search-box';

export function AddTopicPage(): ReactElement {
  usePageTitle('Add topic');
  const { key } = useLocation();

  // Every click on "Add topic" has a new key, so the page starts again also from a plan preview.
  return <TopicIntake key={key} />;
}

function TopicIntake(): ReactElement {
  const { analysis, isLoading, error, existingTopic, ...actions } = useAddTopic();

  if (analysis.isSuccess) {
    return <TopicPreview analysis={analysis.data} onChangeTopic={actions.startAgain} />;
  }
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-10">
      <header className="grid gap-3 text-center">
        <h1 className="text-4xl font-semibold md:text-5xl">What do you want to learn?</h1>
        <p className="text-muted-foreground">
          Type a topic or paste a link. Recall decides if it is one lesson or a plan.
        </p>
      </header>
      <TopicSearchBox isLoading={isLoading} onSubmit={actions.submit} />
      {isLoading && (
        <p role="status" className="text-center text-muted-foreground">
          Reading the sources and splitting them into parts…
        </p>
      )}
      {error && <AnalysisError error={error} />}
      {existingTopic && (
        <ExistingTopicReply topic={existingTopic} onCreateAnyway={actions.createAnyway} />
      )}
      <InputKindCards />
    </div>
  );
}

function AnalysisError({ error }: { error: ApiError }): ReactElement {
  if (TRY_ANOTHER_TOPIC_CODES.includes(error.code)) {
    return <RecallReply message={error.message} />;
  }
  return <FormAlert message={error.message} />;
}
