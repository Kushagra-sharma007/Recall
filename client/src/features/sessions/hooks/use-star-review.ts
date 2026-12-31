import { useQueryClient } from '@tanstack/react-query';

import { type StarState, useStar } from '@/features/questions/hooks/use-star';
import type { StarRequest } from '@/features/questions/types';

import type { SessionReview, TodaySession } from '../types';
import { TODAY_SESSION_QUERY_KEY } from './use-today-session';

/** The star of a question in today's session. */
export function useStarReview(review: SessionReview): StarState {
  const queryClient = useQueryClient();

  return useStar(review, (request) => {
    queryClient.setQueryData<TodaySession>(
      TODAY_SESSION_QUERY_KEY,
      (session) => session && updateStar(session, request),
    );
  });
}

function updateStar(session: TodaySession, { questionId, isStarred }: StarRequest): TodaySession {
  return {
    ...session,
    reviews: session.reviews.map((review) =>
      review.questionId === questionId ? { ...review, isStarred } : review,
    ),
  };
}
