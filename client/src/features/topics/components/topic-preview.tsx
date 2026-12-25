import { ArrowLeft } from 'lucide-react';
import type { ReactElement } from 'react';

import { TOPIC_MODE } from '@/constants/topics';
import { FormAlert } from '@/features/auth/components/form-alert';

import { getTopicErrorMessage } from '../error-message';
import { useTargetDate } from '../hooks/use-target-date';
import { useCreateTopic } from '../hooks/use-topic-mutations';
import type { TopicAnalysis, TopicMode } from '../types';
import { StartActions, TopicSaved } from './start-actions';
import { TargetDateCard } from './target-date-card';
import { TopicOutlineCard } from './topic-outline-card';
import { TopicSummaryCard } from './topic-summary-card';

interface TopicPreviewProps {
  title: string;
  analysis: TopicAnalysis;
  onChangeTopic: () => void;
}

export function TopicPreview({ title, analysis, onChangeTopic }: TopicPreviewProps): ReactElement {
  const dateState = useTargetDate(analysis);
  const creation = useCreateTopic();
  const { chosenAnalysis, targetDate } = dateState;

  function startAs(mode: TopicMode): void {
    const { analysisId, minutesPerDay } = chosenAnalysis;
    creation.mutate({ analysisId, mode, targetDate, minutesPerDay });
  }

  return (
    <div className="grid grid-cols-1 gap-8">
      <ChangeTopicButton onClick={onChangeTopic} />
      <PreviewHeader title={title} analysis={chosenAnalysis} />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[3fr_2fr]">
        <TopicOutlineCard analysis={chosenAnalysis} />
        <div className="grid gap-5">
          <TopicSummaryCard analysis={chosenAnalysis} />
          {creation.isSuccess ? (
            <TopicSaved onAddAnother={onChangeTopic} />
          ) : (
            <>
              <TargetDateCard plan={analysis} state={dateState} />
              {creation.isError && <FormAlert message={getTopicErrorMessage(creation.error)} />}
              <StartActions
                suggestedMode={analysis.suggestedMode}
                isSaving={creation.isPending}
                onStart={startAs}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ChangeTopicButton({ onClick }: { onClick: () => void }): ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Change topic
    </button>
  );
}

type PreviewHeaderProps = Pick<TopicPreviewProps, 'title' | 'analysis'>;

function PreviewHeader({ title, analysis }: PreviewHeaderProps): ReactElement {
  const isPlan = analysis.suggestedMode === TOPIC_MODE.PLAN;

  return (
    <header className="grid justify-items-start gap-3">
      <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary">
        {isPlan ? 'Study plan suggested' : 'Single lesson suggested'}
      </span>
      <h1 className="text-4xl font-semibold wrap-anywhere md:text-5xl">{title}</h1>
      <p className="text-muted-foreground">
        {isPlan
          ? `This is too big for one sitting, so Recall split it into ${analysis.suggestedDays} short days.`
          : 'This fits in one sitting, so it is one lesson.'}
      </p>
    </header>
  );
}
