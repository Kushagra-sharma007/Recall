import { getToday } from '@/lib/calendar-date';

import { useSettings } from './use-settings';

/** Today in the time zone of the learner's settings, which the server uses for every date. */
export function useToday(): string {
  const { data: settings } = useSettings();
  return getToday(settings?.timeZone);
}
