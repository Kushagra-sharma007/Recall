import { apiClient } from '@/lib/api-client';

import type { Settings } from './types';

const SETTINGS_PATH = '/settings';

export async function saveSettings(settings: Settings): Promise<Settings> {
  const response = await apiClient.put<Settings>(SETTINGS_PATH, settings);
  return response.data;
}

export async function getSettings(): Promise<Settings> {
  const response = await apiClient.get<Settings>(SETTINGS_PATH);
  return response.data;
}
