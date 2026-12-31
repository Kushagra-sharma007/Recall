import type { ReactElement } from 'react';

import { ANSWER_MAX_LENGTH } from '@/constants/questions';

import type { ReviewAnswer } from '../types';

interface ShortAnswerBoxProps {
  answer: ReviewAnswer | undefined;
  isReadOnly: boolean;
  onWrite: (text: string) => void;
}

export function ShortAnswerBox({ answer, isReadOnly, onWrite }: ShortAnswerBoxProps): ReactElement {
  return (
    <div className="rounded-2xl border border-input bg-card p-6 transition-colors focus-within:border-primary">
      <textarea
        aria-label="Your answer"
        value={answer?.text ?? ''}
        readOnly={isReadOnly}
        maxLength={ANSWER_MAX_LENGTH}
        placeholder={
          answer?.dontKnow
            ? 'You chose "I don\'t know". You can still write an answer here.'
            : undefined
        }
        onChange={(event) => {
          onWrite(event.target.value);
        }}
        className="block min-h-40 w-full resize-none bg-transparent text-lg outline-none placeholder:text-muted-foreground"
      />
      <p className="mt-4 text-sm text-muted-foreground">
        Answer in your own words. All answers are checked together when you submit.
      </p>
    </div>
  );
}
