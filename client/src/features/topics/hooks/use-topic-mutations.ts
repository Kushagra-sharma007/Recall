import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
import { generatePath, useNavigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { analyzeTopic, checkTargetDate, createTopic, deleteTopic } from '../api';
import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreatedTopic,
  CreateTopicRequest,
  TargetDateCheck,
  TopicAnalysis,
} from '../types';
import { TOPICS_QUERY_KEY } from './use-topics';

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
  const navigate = useNavigate();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<CreatedTopic, ApiError, CreateTopicRequest>({
    mutationFn: createTopic,
    onSuccess: ({ topicId }) => {
      void navigate(generatePath(ROUTES.TOPIC, { topicId }));
    },
    onError: logoutOnUnauthorized,
  });
}

export function useDeleteTopic(): UseMutationResult<void, ApiError, string> {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<void, ApiError, string>({
    mutationFn: deleteTopic,
    onSuccess: () => {
      // Without the saved list, the Topics page never shows the deleted topic for a moment.
      queryClient.removeQueries({ queryKey: TOPICS_QUERY_KEY, exact: true });
      void navigate(ROUTES.TOPICS, { replace: true });
    },
    onError: logoutOnUnauthorized,
  });
}
