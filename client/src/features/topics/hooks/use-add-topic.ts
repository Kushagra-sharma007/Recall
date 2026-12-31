import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { checkExistingTopic } from '../api';
import type {
  AnalyzeTopicRequest,
  ExistingTopic,
  ExistingTopicCheck,
  TopicAnalysis,
} from '../types';
import { useAnalyzeTopic } from './use-topic-mutations';

interface AddTopicState {
  analysis: UseMutationResult<TopicAnalysis, ApiError, AnalyzeTopicRequest>;
  isLoading: boolean;
  error: ApiError | null;
  /** Present while the learner decides between the topic they have and a new one. */
  existingTopic: ExistingTopic | undefined;
  submit: (input: string) => void;
  createAnyway: () => void;
  startAgain: () => void;
}

/** Looks for the topic among the learner's own ones first, so the AI is only used for a new one. */
export function useAddTopic(): AddTopicState {
  const analysis = useAnalyzeTopic();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();
  const check = useMutation<ExistingTopicCheck, ApiError, AnalyzeTopicRequest>({
    mutationFn: checkExistingTopic,
    onSuccess: ({ existingTopic }, request) => {
      if (!existingTopic) {
        analysis.mutate(request);
      }
    },
    onError: logoutOnUnauthorized,
  });

  return {
    analysis,
    isLoading: check.isPending || analysis.isPending,
    error: check.error ?? analysis.error,
    existingTopic: analysis.isIdle ? check.data?.existingTopic : undefined,
    submit: (input) => {
      analysis.reset();
      check.mutate({ input });
    },
    createAnyway: () => {
      if (check.variables) {
        analysis.mutate(check.variables);
      }
    },
    startAgain: () => {
      analysis.reset();
      check.reset();
    },
  };
}
