import type { ReactElement } from 'react';

import { LESSON_STEPS } from '@/constants/lessons';
import { cn } from '@/lib/utils';

import type { LessonStep } from '../types';

export function LessonSteps({ currentStep }: { currentStep: LessonStep }): ReactElement {
  return (
    <ol className="flex items-center gap-3">
      {LESSON_STEPS.map((step, index) => (
        <StepItem key={step} name={step} number={index + 1} isCurrent={step === currentStep} />
      ))}
    </ol>
  );
}

interface StepItemProps {
  name: LessonStep;
  number: number;
  isCurrent: boolean;
}

function StepItem({ name, number, isCurrent }: StepItemProps): ReactElement {
  return (
    <li
      aria-current={isCurrent ? 'step' : undefined}
      className={cn(
        'flex items-center gap-2 font-medium not-first:before:mr-1 not-first:before:h-px not-first:before:w-6 not-first:before:bg-border not-first:before:content-[""]',
        !isCurrent && 'text-muted-foreground',
      )}
    >
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
          isCurrent && 'border-primary bg-primary text-primary-foreground',
        )}
      >
        {number}
      </span>
      <span className={cn(!isCurrent && 'sr-only sm:not-sr-only')}>{name}</span>
    </li>
  );
}
