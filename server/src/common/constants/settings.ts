export const DAILY_MINUTES_OPTIONS = [10, 20, 30, 45] as const;

export type DailyMinutes = (typeof DAILY_MINUTES_OPTIONS)[number];

/** "HH:mm" in 24-hour format, for example "21:00". */
export const REMINDER_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Settings a new user starts with, also applied when setup is skipped.
 * reminderTime is local time in timeZone.
 */
export const DEFAULT_SETTINGS = {
  dailyMinutes: 20,
  reminderEnabled: true,
  reminderTime: '09:00',
  weeklyReportEnabled: true,
  timeZone: 'Asia/Kolkata',
} as const;
