import bcrypt from 'bcryptjs';

import { BCRYPT_SALT_ROUNDS } from '../../common/constants/auth';
import type { IPasswordHasher } from './password-hasher';

export class BcryptPasswordHasher implements IPasswordHasher {
  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  }

  async matches(password: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }
}
