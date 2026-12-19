import { NotFoundError } from '../../common/errors/http-errors';
import {
  BaseRepository,
  type Entity,
  type StoredRecord,
} from '../../common/repositories/base.repository';
import { UserModel, type UserRecord } from './user.model';

export type User = Entity<UserRecord>;
export type UserSettings = UserRecord['settings'];

export interface IUserRepository {
  create(data: Partial<UserRecord>): Promise<User>;
  existsByEmail(email: string): Promise<boolean>;
  getByEmail(email: string): Promise<User>;
  getById(id: string): Promise<User>;
  saveSettingsAndCompleteSetup(id: string, settings: UserSettings): Promise<User>;
}

const USER_ENTITY_NAME = 'User';
const EMAIL_FIELD = 'email';

export class UserRepository extends BaseRepository<UserRecord> implements IUserRepository {
  constructor() {
    super(UserModel, USER_ENTITY_NAME);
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
}

// Stored emails are trimmed and lowercased by the model, so lookups must match that form.
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
