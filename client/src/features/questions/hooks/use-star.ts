import { useMutation } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { changeStar } from '../api';
import type { StarRequest } from '../types';

export interface StarState {
  isStarred: boolean;
  error: ApiError | null;
  toggleStar: () => void;
}

/** The star of a question. It changes at once, before it is saved. */
export function useStar(
  { questionId, isStarred: isStarSaved }: StarRequest,
  onSaved: (request: StarRequest) => void,
): StarState {
  const logoutOnUnauthorized = useLogoutOnUnauthorized();
  const { mutate, variables, isPending, error } = useMutation<unknown, ApiError, StarRequest>({
    mutationFn: changeStar,
    // Quick clicks are saved one after the other, so the last one counts.
    scope: { id: `star-${questionId}` },
    onSuccess: (_data, request) => {
      onSaved(request);
    },
    onError: logoutOnUnauthorized,
  });
  const isStarred = isPending ? variables.isStarred : isStarSaved;

  return {
    isStarred,
    error,
    toggleStar() {
      mutate({ questionId, isStarred: !isStarred });
    },
  };
}
