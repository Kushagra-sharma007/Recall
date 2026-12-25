import { ArrowLeft } from 'lucide-react';
import type { ReactElement } from 'react';

import { TOPIC_MODE } from '@/constants/topics';

import type { TopicAnalysis } from '../types';
import { StartActions } from './start-actions';
import { TopicOutlineCard } from './topic-outline-card';
import { TopicSummaryCard } from './topic-summary-card';

interface TopicPreviewProps {
  title: string;
  analysis: TopicAnalysis;
  onChangeTopic: () => void;
}

export function TopicPreview({ title, analysis, onChangeTopic }: TopicPreviewProps): ReactElement {
  return (
    <div className="grid grid-cols-1 gap-8">
      <button
        type="button"
        onClick={onChangeTopic}
        className="flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Change topic
      </button>
      <PreviewHeader title={title} analysis={analysis} />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[3fr_2fr]">
        <TopicOutlineCard analysis={analysis} />
        <div className="grid gap-5">
          <TopicSummaryCard analysis={analysis} />
          <StartActions analysis={analysis} onAddAnother={onChangeTopic} />
        </div>
      </div>
    </div>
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
