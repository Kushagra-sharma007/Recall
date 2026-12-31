import { NotFoundError } from '../../common/errors/http-errors';
import {
  BaseRepository,
  type Entity,
  type StoredRecord,
} from '../../common/repositories/base.repository';
import type { Streak } from '../../core/streak/streak-rules';
import { EmailTakenError } from './email-taken-error';
import { UserModel, type UserRecord } from './user.model';

export type User = Entity<UserRecord>;
export type UserSettings = UserRecord['settings'];
/** The field that keeps when the last email of a kind was sent. */
export type EmailSentField = 'lastReminderSentAt' | 'lastWeeklyReportAt';

export interface IUserRepository {
  create(data: Partial<UserRecord>): Promise<User>;
  existsByEmail(email: string): Promise<boolean>;
  getByEmail(email: string): Promise<User>;
  getById(id: string): Promise<User>;
  saveSettingsAndCompleteSetup(id: string, settings: UserSettings): Promise<User>;
  saveStreak(id: string, streak: Streak): Promise<void>;
  /** The learners who turned on the reminder or the weekly report. */
  getEmailSubscribers(): Promise<User[]>;
  /** Marks an email as sent. Gives false when another run was faster, so nobody gets it twice. */
  claimEmail(user: User, field: EmailSentField, sentAt: Date): Promise<boolean>;
}

const USER_ENTITY_NAME = 'User';
const EMAIL_FIELD = 'email';
const DUPLICATE_KEY_CODE = 11000;

export class UserRepository extends BaseRepository<UserRecord> implements IUserRepository {
  constructor() {
    super(UserModel, USER_ENTITY_NAME);
  }

  // Two sign ups at the same moment both pass existsByEmail; the unique index stops the second.
  override async create(data: Partial<UserRecord>): Promise<User> {
    try {
      return await super.create(data);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new EmailTakenError();
      }
      throw error;
    }
  }

  async existsByEmail(email: string): Promise<boolean> {
    const match = await this.model.exists({ email: normalizeEmail(email) });
    return match !== null;
  }

  async getByEmail(email: string): Promise<User> {
    const record = await this.model
      .findOne({ email: normalizeEmail(email) })
      .lean<StoredRecord<UserRecord>>();
    if (record === null) {
      throw new NotFoundError(this.entityName, email, EMAIL_FIELD);
    }
    return this.toEntity(record);
  }

  async saveSettingsAndCompleteSetup(id: string, settings: UserSettings): Promise<User> {
    return this.updateById(id, { settings, isSetupComplete: true });
  }

  async saveStreak(id: string, { days, lastActiveDate }: Streak): Promise<void> {
    await this.updateById(id, { streak: days, lastActiveDate });
  }

  async getEmailSubscribers(): Promise<User[]> {
    const records = await this.model
      .find({
        $or: [{ 'settings.reminderEnabled': true }, { 'settings.weeklyReportEnabled': true }],
      })
      .lean<StoredRecord<UserRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async claimEmail(user: User, field: EmailSentField, sentAt: Date): Promise<boolean> {
    // In a MongoDB filter null also matches a missing field.
    const { modifiedCount } = await this.model.updateOne(
      { _id: user.id, [field]: user[field] ?? null },
      { [field]: sentAt },
    );
    return modifiedCount === 1;
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === DUPLICATE_KEY_CODE;
}

// Stored emails are trimmed and lowercased by the model, so lookups must match that form.
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
