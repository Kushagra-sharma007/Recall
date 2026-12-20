import type { DAILY_MINUTES_OPTIONS } from '@/constants/settings';

export type DailyMinutes = (typeof DAILY_MINUTES_OPTIONS)[number];

export interface Settings {
  dailyMinutes: DailyMinutes;
  reminderEnabled: boolean;
  reminderTime: string;
  weeklyReportEnabled: boolean;
  timeZone: string;
}
