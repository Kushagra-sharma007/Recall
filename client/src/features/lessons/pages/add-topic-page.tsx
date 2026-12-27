import type { ReactElement } from 'react';

import { NOT_LEARNING_TOPIC_CODE } from '@/constants/lessons';
import { FormAlert } from '@/features/auth/components/form-alert';
import type { ApiError } from '@/lib/api-error';

import { LessonView } from '../components/lesson-view';
import { RecallReply } from '../components/recall-reply';
import { TopicSearchBox } from '../components/topic-search-box';
import { useLessonPreview } from '../hooks/use-lesson-preview';

export function AddTopicPage(): ReactElement {
  const preview = useLessonPreview();

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-10">
      <header className="grid gap-3 text-center">
        <h1 className="text-4xl font-semibold md:text-5xl">What do you want to learn?</h1>
        <p className="text-muted-foreground">
          Type a topic. Recall finds sources and writes the key points.
        </p>
      </header>
      <TopicSearchBox
        isLoading={preview.isPending}
        onSubmit={(topic) => {
          preview.mutate({ topic });
        }}
      />
      {preview.isPending && (
        <p role="status" className="text-center text-muted-foreground">
          Finding sources and writing key points…
        </p>
      )}
      {preview.isError && <PreviewError error={preview.error} />}
      {preview.isSuccess && <LessonView key={preview.data.title} lesson={preview.data} />}
    </div>
  );
}

function PreviewError({ error }: { error: ApiError }): ReactElement {
  if (error.code === NOT_LEARNING_TOPIC_CODE) {
    return <RecallReply message={error.message} />;
  }
  return <FormAlert message={error.message} />;
}
