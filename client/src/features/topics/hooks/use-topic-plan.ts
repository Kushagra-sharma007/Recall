import {
  type QueryClient,
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query';
import { generatePath, useNavigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import { QUESTIONS_QUERY_KEY } from '@/features/questions/hooks/use-starred-questions';
import type { ApiError } from '@/lib/api-error';

import { makePlan, openNextDay, updateTopic } from '../api';
import type { TopicDay, UpdateTopicRequest } from '../types';
import { TOPICS_QUERY_KEY } from './use-topics';

export function useUpdateTopic(
  topicId: string,
): UseMutationResult<void, ApiError, UpdateTopicRequest> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation({
    mutationFn: (request: UpdateTopicRequest) => updateTopic(topicId, request),
    onSuccess: () => reloadTopic(queryClient),
    onError: logoutOnUnauthorized,
  });
}

export function useMakePlan(topicId: string): UseMutationResult<void, ApiError> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation({
    mutationFn: () => makePlan(topicId),
    onSuccess: () => reloadTopic(queryClient),
    onError: logoutOnUnauthorized,
  });
}

/** Opens the next day today and shows its lesson. */
export function useOpenNextDay(
  topicId: string,
  { dayNumber }: Pick<TopicDay, 'dayNumber'>,
): UseMutationResult<void, ApiError> {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation({
    mutationFn: () => openNextDay(topicId),
    onSuccess: async () => {
      await reloadTopic(queryClient);
      await navigate(generatePath(ROUTES.LESSON, { topicId, dayNumber: String(dayNumber) }));
    },
    onError: logoutOnUnauthorized,
  });
}

/** The review dates of the questions can change together with the topic. */
async function reloadTopic(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY }),
    queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY }),
  ]);
}
