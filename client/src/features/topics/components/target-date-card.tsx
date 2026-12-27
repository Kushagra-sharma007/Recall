import { CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';

import { FormAlert } from '@/features/auth/components/form-alert';
import { ChoiceChip } from '@/features/settings/components/choice-chip';
import { formatDayAndMonth } from '@/lib/calendar-date';

import { getTopicErrorMessage } from '../error-message';
import type { TargetDateState } from '../hooks/use-target-date';
import type { PlanPreview } from '../types';
import { TargetDateField } from './target-date-field';

interface TargetDateCardProps {
  /** The plan for the learner's daily study time. */
  plan: PlanPreview;
  state: TargetDateState;
}

export function TargetDateCard({ plan, state }: TargetDateCardProps): ReactElement {
  return (
    <section className="grid gap-4 rounded-2xl border bg-card p-6">
      <div>
        <h2 className="text-xl font-semibold">Need it by a date?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Optional. Useful for an interview or exam.
        </p>
      </div>
      <TargetDateField
        value={state.targetDate}
        onChange={state.changeDate}
        onClear={state.clearDate}
      />
      {state.isChecking && (
        <p role="status" className="text-sm text-muted-foreground">
          Checking your plan…
        </p>
      )}
      {state.error && <FormAlert message={getTopicErrorMessage(state.error)} />}
      {state.isChecked && <CheckResult plan={plan} state={state} />}
    </section>
  );
}

function CheckResult({ plan, state }: TargetDateCardProps): ReactElement {
  const { targetDate = '', fasterPlan } = state;

  if (!fasterPlan) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {`You finish on ${formatDayAndMonth(plan.endDate)}, in time for ${formatDayAndMonth(targetDate)}.`}
      </p>
    );
  }
  return (
    <>
      <p
        role="status"
        className="flex gap-3 rounded-xl border border-primary/30 bg-primary-soft px-4 py-3 text-sm text-primary"
      >
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        {`At ${plan.minutesPerDay} minutes a day this ends on ${formatDayAndMonth(plan.endDate)}. Study up to ${fasterPlan.minutesPerDay} minutes a day to finish by ${formatDayAndMonth(targetDate)}.`}
      </p>
      <PaceChoice plan={plan} fasterPlan={fasterPlan} state={state} />
    </>
  );
}

interface PaceChoiceProps extends TargetDateCardProps {
  fasterPlan: PlanPreview;
}

function PaceChoice({ plan, fasterPlan, state }: PaceChoiceProps): ReactElement {
  return (
    <div role="group" aria-label="Minutes a day" className="flex flex-wrap gap-2">
      <ChoiceChip
        isSelected={state.isFasterPlanChosen}
        onClick={() => {
          state.setIsFasterPlanChosen(true);
        }}
      >
        {fasterPlan.minutesPerDay} min a day
      </ChoiceChip>
      <ChoiceChip
        isSelected={!state.isFasterPlanChosen}
        onClick={() => {
          state.setIsFasterPlanChosen(false);
        }}
      >
        Keep {plan.minutesPerDay} min
      </ChoiceChip>
    </div>
  );
}
