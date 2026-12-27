export const DAILY_MINUTES_OPTIONS = [10, 20, 30, 45] as const;

export const REMINDER_TIME_OPTIONS = ['07:00', '09:00', '13:00', '18:00', '21:00'] as const;

export const DEFAULT_SETTINGS = {
  dailyMinutes: 20,
  reminderEnabled: false,
  reminderTime: '09:00',
  weeklyReportEnabled: false,
} as const;
