import { useState } from 'react';

import type { ApiError } from '@/lib/api-error';

import type { PlanPreview, TopicAnalysis } from '../types';
import { useCheckTargetDate } from './use-topic-mutations';

export interface TargetDateState {
  targetDate?: string;
  isChecking: boolean;
  isChecked: boolean;
  error: ApiError | null;
  /** Present only when the plan would end after the target date. */
  fasterPlan?: PlanPreview;
  isFasterPlanChosen: boolean;
  /** The analysis with the days of the plan the learner has chosen. */
  chosenAnalysis: TopicAnalysis;
  changeDate: (targetDate: string) => void;
  clearDate: () => void;
  setIsFasterPlanChosen: (isChosen: boolean) => void;
}

export function useTargetDate(analysis: TopicAnalysis): TargetDateState {
  const check = useCheckTargetDate();
  const [isFasterPlanChosen, setIsFasterPlanChosen] = useState(false);
  const fasterPlan = check.data?.fasterPlan;

  return {
    targetDate: check.variables?.targetDate,
    isChecking: check.isPending,
    isChecked: check.isSuccess,
    error: check.error,
    fasterPlan,
    isFasterPlanChosen,
    chosenAnalysis: isFasterPlanChosen ? { ...analysis, ...fasterPlan } : analysis,
    changeDate: (targetDate) => {
      setIsFasterPlanChosen(false);
      check.mutate({ analysisId: analysis.analysisId, targetDate });
    },
    clearDate: () => {
      setIsFasterPlanChosen(false);
      check.reset();
    },
    setIsFasterPlanChosen,
  };
}
