import { Check } from 'lucide-react';
import type { ReactElement } from 'react';

import { LESSON_STEPS } from '@/constants/lessons';
import { cn } from '@/lib/utils';

import type { LessonStep } from '../types';

export function LessonSteps({ currentStep }: { currentStep: LessonStep }): ReactElement {
  const currentIndex = LESSON_STEPS.indexOf(currentStep);
  return (
    <ol className="flex items-center gap-3">
      {LESSON_STEPS.map((step, index) => (
        <li
          key={step}
          aria-current={index === currentIndex ? 'step' : undefined}
          className={cn(
            'flex items-center gap-2 font-medium not-first:before:mr-1 not-first:before:h-px not-first:before:w-6 not-first:before:bg-border not-first:before:content-[""]',
            index > currentIndex && 'text-muted-foreground',
          )}
        >
          {index < currentIndex ? (
            <DoneMark />
          ) : (
            <StepNumber number={index + 1} isCurrent={index === currentIndex} />
          )}
          <span className={cn(index !== currentIndex && 'sr-only sm:not-sr-only')}>{step}</span>
        </li>
      ))}
    </ol>
  );
}

const MARK_STYLE =
  'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold';

function DoneMark(): ReactElement {
  return (
    <span className={cn(MARK_STYLE, 'border-strong bg-strong text-primary-foreground')}>
      <Check className="size-3.5" aria-label="Done" />
    </span>
  );
}

function StepNumber({ number, isCurrent }: { number: number; isCurrent: boolean }): ReactElement {
  return (
    <span
      className={cn(MARK_STYLE, isCurrent && 'border-primary bg-primary text-primary-foreground')}
    >
      {number}
    </span>
  );
}
