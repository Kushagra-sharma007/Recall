import { cn } from 'cn';
import { Play } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { TOPIC_MODE } from '@/constants/topics';

import type { TopicMode } from '../types';

const ACTION_CLASS = 'h-12 min-w-0 flex-1 rounded-full text-base';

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
    <div className="flex gap-3">
      <Button
        disabled={isSaving}
        onClick={() => {
          onStart(suggestedMode);
        }}
        className={cn(ACTION_CLASS, 'font-semibold')}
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
          className={ACTION_CLASS}
        >
          Just one lesson
        </Button>
      )}
    </div>
  );
}
