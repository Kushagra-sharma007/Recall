import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { analyzeTopic, checkTargetDate, createTopic } from '../api';
import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreatedTopic,
  CreateTopicRequest,
  TargetDateCheck,
  TopicAnalysis,
} from '../types';

export function useAnalyzeTopic(): UseMutationResult<TopicAnalysis, ApiError, AnalyzeTopicRequest> {
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<TopicAnalysis, ApiError, AnalyzeTopicRequest>({
    mutationFn: analyzeTopic,
    onError: logoutOnUnauthorized,
  });
}

export function useCheckTargetDate(): UseMutationResult<
  TargetDateCheck,
  ApiError,
  CheckTargetDateRequest
> {
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<TargetDateCheck, ApiError, CheckTargetDateRequest>({
    mutationFn: checkTargetDate,
    onError: logoutOnUnauthorized,
  });
}

export function useCreateTopic(): UseMutationResult<CreatedTopic, ApiError, CreateTopicRequest> {
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<CreatedTopic, ApiError, CreateTopicRequest>({
    mutationFn: createTopic,
    onError: logoutOnUnauthorized,
  });
}
