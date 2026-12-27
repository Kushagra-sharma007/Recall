import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import { changeStar } from '@/features/questions/api';
import type { StarRequest } from '@/features/questions/types';
import type { ApiError } from '@/lib/api-error';

import type { SessionReview, TodaySession } from '../types';
import { TODAY_SESSION_QUERY_KEY } from './use-today-session';

interface ReviewStar {
  isStarred: boolean;
  error: ApiError | null;
  toggleStar: () => void;
}

/** The star of a question in today's session. It changes at once, before it is saved. */
export function useStarReview({ questionId, isStarred: isStarSaved }: SessionReview): ReviewStar {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();
  const { mutate, variables, isPending, error } = useMutation<unknown, ApiError, StarRequest>({
    mutationFn: changeStar,
    // Quick clicks are saved one after the other, so the last one counts.
    scope: { id: `star-${questionId}` },
    onSuccess: (_data, request) => {
      queryClient.setQueryData<TodaySession>(
        TODAY_SESSION_QUERY_KEY,
        (session) => session && updateStar(session, request),
      );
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

function updateStar(session: TodaySession, { questionId, isStarred }: StarRequest): TodaySession {
  return {
    ...session,
    reviews: session.reviews.map((review) =>
      review.questionId === questionId ? { ...review, isStarred } : review,
    ),
  };
}
