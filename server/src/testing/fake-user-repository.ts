import { now } from 'mongoose';

import { DEFAULT_SETTINGS } from '../common/constants/settings';
import { NotFoundError } from '../common/errors/http-errors';
import type { Streak } from '../core/streak/streak-rules';
import type { UserRecord } from '../modules/users/user.model';
import type {
  EmailSentField,
  IUserRepository,
  User,
  UserSettings,
} from '../modules/users/user.repository';

export class FakeUserRepository implements IUserRepository {
  readonly users: User[] = [];

  create(data: Partial<UserRecord>): Promise<User> {
    const user = { ...buildNewUser(String(this.users.length + 1)), ...data };
    this.users.push(user);
    return Promise.resolve(user);
  }

  existsByEmail(email: string): Promise<boolean> {
    return Promise.resolve(this.users.some((user) => user.email === email));
  }

  getByEmail(email: string): Promise<User> {
    const user = this.users.find((candidate) => candidate.email === email);
    return user ? Promise.resolve(user) : Promise.reject(new NotFoundError('User', email, 'email'));
  }

  getById(id: string): Promise<User> {
    const user = this.users.find((candidate) => candidate.id === id);
    return user ? Promise.resolve(user) : Promise.reject(new NotFoundError('User', id));
  }

  async saveSettingsAndCompleteSetup(id: string, settings: UserSettings): Promise<User> {
    const user = await this.getById(id);
    user.settings = settings;
    user.isSetupComplete = true;
    return user;
  }

  async saveStreak(id: string, { days, lastActiveDate }: Streak): Promise<void> {
    const user = await this.getById(id);
    user.streak = days;
    user.lastActiveDate = lastActiveDate;
  }

  getEmailSubscribers(): Promise<User[]> {
    const subscribers = this.users.filter(
      ({ settings }) => settings.reminderEnabled || settings.weeklyReportEnabled,
    );
    return Promise.resolve(subscribers.map((user) => ({ ...user })));
  }

  async claimEmail(user: User, field: EmailSentField, sentAt: Date): Promise<boolean> {
    const savedUser = await this.getById(user.id);
    if (savedUser[field] !== user[field]) {
      return false;
    }
    Object.assign(savedUser, { [field]: sentAt });
    return true;
  }
}

function buildNewUser(id: string): User {
  const createdAt = now();
  return {
    id,
    name: '',
    email: '',
    passwordHash: '',
    isSetupComplete: false,
    settings: { ...DEFAULT_SETTINGS },
    createdAt,
    updatedAt: createdAt,
  };
}
