import { Check, X } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

import type { QuestionOption, ReviewAnswer } from '../types';

interface McqOptionsProps {
  options: readonly QuestionOption[];
  /** Missing until the learner has answered. */
  answer: ReviewAnswer | undefined;
  isChecking: boolean;
  onChoose: (optionId: string) => void;
}

export function McqOptions({
  options,
  answer,
  isChecking,
  onChoose,
}: McqOptionsProps): ReactElement {
  return (
    <div className="grid gap-3">
      {options.map((option) => (
        <OptionButton
          key={option.optionId}
          option={option}
          look={getOptionLook(option.optionId, answer)}
          isDisabled={isChecking || answer !== undefined}
          onClick={() => {
            onChoose(option.optionId);
          }}
        />
      ))}
      {answer?.result && (
        <section role="status" className="mt-3 grid gap-2 rounded-2xl border bg-card p-5">
          <h2 className="font-sans text-sm font-semibold text-strong">Why</h2>
          <p className="wrap-anywhere text-foreground/80">{answer.result.explanation}</p>
        </section>
      )}
    </div>
  );
}

const OPTION_LOOK = {
  OPEN: { card: 'bg-card enabled:hover:border-primary/50', letter: 'bg-secondary' },
  CORRECT: { card: 'border-strong bg-strong/8', letter: 'bg-strong text-background' },
  WRONG: { card: 'border-weak bg-weak/8', letter: 'bg-weak text-background' },
  OTHER: { card: 'bg-card opacity-60', letter: 'bg-secondary' },
} as const;

type OptionLook = keyof typeof OPTION_LOOK;

function getOptionLook(optionId: string, answer: ReviewAnswer | undefined): OptionLook {
  if (answer?.result === undefined) {
    return 'OPEN';
  }
  if (optionId === answer.result.correctOptionId) {
    return 'CORRECT';
  }
  return optionId === answer.text ? 'WRONG' : 'OTHER';
}

interface OptionButtonProps {
  option: QuestionOption;
  look: OptionLook;
  isDisabled: boolean;
  onClick: () => void;
}

function OptionButton({ option, look, isDisabled, onClick }: OptionButtonProps): ReactElement {
  const { card, letter } = OPTION_LOOK[look];
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:px-5',
        card,
      )}
    >
      <span
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold',
          letter,
        )}
      >
        {option.optionId}
      </span>
      <span className="min-w-0 flex-1 wrap-anywhere">{option.text}</span>
      {look === 'CORRECT' && (
        <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-strong">
          <Check className="size-4" aria-hidden />
          Correct
        </span>
      )}
      {look === 'WRONG' && (
        <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-weak">
          <X className="size-4" aria-hidden />
          Wrong
        </span>
      )}
    </button>
  );
}
