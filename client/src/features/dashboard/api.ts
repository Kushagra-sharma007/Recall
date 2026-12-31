import { apiClient } from '@/lib/api-client';

import type { Dashboard } from './types';

export async function getDashboard(): Promise<Dashboard> {
  const response = await apiClient.get<Dashboard>('/dashboard');
  return response.data;
}
