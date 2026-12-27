import { apiClient } from '@/lib/api-client';

import type { StarRequest } from './types';

export async function changeStar({ questionId, isStarred }: StarRequest): Promise<void> {
  const path = `/questions/${questionId}/star`;
  await (isStarred ? apiClient.post(path) : apiClient.delete(path));
}
