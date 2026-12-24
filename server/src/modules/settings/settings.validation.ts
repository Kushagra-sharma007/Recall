import { z } from 'zod';

import { DAILY_MINUTES_OPTIONS, REMINDER_TIME_PATTERN } from '../../common/constants/settings';
import type { Settings } from './settings.types';

export const updateSettingsSchema = z.object({
  dailyMinutes: z.literal(DAILY_MINUTES_OPTIONS),
  reminderEnabled: z.boolean(),
  reminderTime: z.string().regex(REMINDER_TIME_PATTERN, 'Must be HH:mm, for example 09:00'),
  weeklyReportEnabled: z.boolean(),
  timeZone: z
    .string()
    .refine(isValidTimeZone, 'Must be a valid time zone, for example Asia/Kolkata'),
}) satisfies z.ZodType<Settings>;

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch (error) {
    if (error instanceof RangeError) {
      return false;
    }
    throw error;
  }
}
