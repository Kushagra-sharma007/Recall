import { CircleCheck, Play } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { NOT_FOUND_CODE, TOPIC_MODE } from '@/constants/topics';
import { FormAlert } from '@/features/auth/components/form-alert';
import type { ApiError } from '@/lib/api-error';

import { useCreateTopic } from '../hooks/use-topic-mutations';
import type { TopicAnalysis, TopicMode } from '../types';

interface StartActionsProps {
  analysis: TopicAnalysis;
  onAddAnother: () => void;
}

export function StartActions({ analysis, onAddAnother }: StartActionsProps): ReactElement {
  const creation = useCreateTopic();
  const isPlan = analysis.suggestedMode === TOPIC_MODE.PLAN;

  function startAs(mode: TopicMode): void {
    creation.mutate({ analysisId: analysis.analysisId, mode });
  }

  if (creation.isSuccess) {
    return <TopicSaved onAddAnother={onAddAnother} />;
  }
  return (
    <div className="grid gap-3">
      {creation.isError && <FormAlert message={getStartErrorMessage(creation.error)} />}
      <Button
        disabled={creation.isPending}
        onClick={() => {
          startAs(analysis.suggestedMode);
        }}
        className="h-14 rounded-full text-base font-semibold"
      >
        <Play className="fill-current" />
        {isPlan ? 'Start plan' : 'Start lesson'}
      </Button>
      {isPlan && (
        <Button
          variant="outline"
          disabled={creation.isPending}
          onClick={() => {
            startAs(TOPIC_MODE.SINGLE_LESSON);
          }}
          className="h-11 rounded-full"
        >
          Just one lesson
        </Button>
      )}
      {isPlan && <p className="text-center text-sm text-muted-foreground">Day 1 is ready today</p>}
    </div>
  );
}

function TopicSaved({ onAddAnother }: { onAddAnother: () => void }): ReactElement {
  return (
    <div className="grid gap-4 rounded-2xl border bg-card p-6">
      <p role="status" className="flex items-center gap-2 font-semibold">
        <CircleCheck className="size-5 text-strong" aria-hidden />
        Saved to your topics
      </p>
      <Button variant="outline" onClick={onAddAnother} className="h-11 rounded-full">
        Add another topic
      </Button>
    </div>
  );
}

function getStartErrorMessage(error: ApiError): string {
  return error.code === NOT_FOUND_CODE
    ? 'This suggestion has expired. Go back and analyze the topic again.'
    : error.message;
}
