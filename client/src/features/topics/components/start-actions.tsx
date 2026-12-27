import { Play } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { TOPIC_MODE } from '@/constants/topics';

import type { TopicMode } from '../types';

interface StartActionsProps {
  suggestedMode: TopicMode;
  isSaving: boolean;
  onStart: (mode: TopicMode) => void;
}

export function StartActions({
  suggestedMode,
  isSaving,
  onStart,
}: StartActionsProps): ReactElement {
  const isPlan = suggestedMode === TOPIC_MODE.PLAN;

  return (
    <div className="grid gap-3">
      <Button
        disabled={isSaving}
        onClick={() => {
          onStart(suggestedMode);
        }}
        className="h-14 rounded-full text-base font-semibold"
      >
        <Play className="fill-current" />
        {isPlan ? 'Start plan' : 'Start lesson'}
      </Button>
      {isPlan && (
        <Button
          variant="outline"
          disabled={isSaving}
          onClick={() => {
            onStart(TOPIC_MODE.SINGLE_LESSON);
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
