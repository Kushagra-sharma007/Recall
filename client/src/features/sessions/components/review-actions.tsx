import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';

interface ReviewActionsProps {
  isFirst: boolean;
  isLast: boolean;
  isChecking: boolean;
  canSayDontKnow: boolean;
  /** Only shown on the last question. */
  finishText: string;
  answeredCount: number;
  totalCount: number;
  onBack: () => void;
  onDontKnow: () => void;
  onNext: () => void;
  onFinish: () => void;
}

const BUTTON_CLASS = 'h-11 rounded-full px-5 font-semibold';

export function ReviewActions(props: ReviewActionsProps): ReactElement {
  const { isFirst, isLast, isChecking, canSayDontKnow, onBack, onDontKnow, onNext } = props;
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={isFirst || isChecking}
          onClick={onBack}
          className={BUTTON_CLASS}
        >
          <ArrowLeft data-icon="inline-start" />
          Back
        </Button>
        <Button
          variant="ghost"
          disabled={isChecking || !canSayDontKnow}
          onClick={onDontKnow}
          className={BUTTON_CLASS}
        >
          I don&apos;t know
        </Button>
      </div>
      {isLast ? (
        <FinishButton {...props} />
      ) : (
        <Button disabled={isChecking} onClick={onNext} className={BUTTON_CLASS}>
          Next
          <ArrowRight data-icon="inline-end" />
        </Button>
      )}
    </div>
  );
}

function FinishButton({
  isChecking,
  finishText,
  answeredCount,
  totalCount,
  onFinish,
}: ReviewActionsProps): ReactElement {
  return (
    <div className="ml-auto grid justify-items-end gap-3">
      <Button
        disabled={isChecking || answeredCount === 0}
        onClick={onFinish}
        className={BUTTON_CLASS}
      >
        {isChecking ? 'Checking…' : finishText}
        <Check data-icon="inline-end" />
      </Button>
      <p className="text-right text-sm text-muted-foreground">
        Last question. {answeredCount} of {totalCount} answered.
      </p>
    </div>
  );
}
