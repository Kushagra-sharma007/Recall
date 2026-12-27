import type { ReactElement } from 'react';

import { NOT_LEARNING_TOPIC_CODE } from '@/constants/lessons';
import { FormAlert } from '@/features/auth/components/form-alert';
import { TopicPreview } from '@/features/topics/components/topic-preview';
import { useAnalyzeTopic } from '@/features/topics/hooks/use-topic-mutations';
import type { ApiError } from '@/lib/api-error';

import { RecallReply } from '../components/recall-reply';
import { TopicSearchBox } from '../components/topic-search-box';

export function AddTopicPage(): ReactElement {
  const analysis = useAnalyzeTopic();

  if (analysis.isSuccess) {
    return (
      <TopicPreview
        title={analysis.variables.input}
        analysis={analysis.data}
        onChangeTopic={analysis.reset}
      />
    );
  }
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-10">
      <header className="grid gap-3 text-center">
        <h1 className="text-4xl font-semibold md:text-5xl">What do you want to learn?</h1>
        <p className="text-muted-foreground">
          Type a topic. Recall decides if it is one lesson or a plan.
        </p>
      </header>
      <TopicSearchBox
        isLoading={analysis.isPending}
        onSubmit={(topic) => {
          analysis.mutate({ input: topic });
        }}
      />
      {analysis.isPending && (
        <p role="status" className="text-center text-muted-foreground">
          Finding sources and splitting the topic into parts…
        </p>
      )}
      {analysis.isError && <AnalysisError error={analysis.error} />}
    </div>
  );
}

function AnalysisError({ error }: { error: ApiError }): ReactElement {
  if (error.code === NOT_LEARNING_TOPIC_CODE) {
    return <RecallReply message={error.message} />;
  }
  return <FormAlert message={error.message} />;
}
