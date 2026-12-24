import type { IUserRepository, UserSettings } from '../users/user.repository';
import type { Settings } from './settings.types';

export interface ISettingsService {
  getSettings(userId: string): Promise<Settings>;
  updateSettings(userId: string, settings: Settings): Promise<Settings>;
}

export class SettingsService implements ISettingsService {
  constructor(private readonly userRepository: IUserRepository) {}

  async getSettings(userId: string): Promise<Settings> {
    const user = await this.userRepository.getById(userId);
    return toSettings(user.settings);
  }

  async updateSettings(userId: string, settings: Settings): Promise<Settings> {
    const user = await this.userRepository.saveSettingsAndCompleteSetup(userId, settings);
    return toSettings(user.settings);
  }
}

function toSettings(userSettings: UserSettings): Settings {
  return {
    dailyMinutes: userSettings.dailyMinutes,
    reminderEnabled: userSettings.reminderEnabled,
    reminderTime: userSettings.reminderTime,
    weeklyReportEnabled: userSettings.weeklyReportEnabled,
    timeZone: userSettings.timeZone,
  };
}
