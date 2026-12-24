import type { DailyMinutes } from '../../common/constants/settings';

export interface Settings {
  dailyMinutes: DailyMinutes;
  reminderEnabled: boolean;
  reminderTime: string;
  weeklyReportEnabled: boolean;
  timeZone: string;
}
