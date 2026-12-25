/** bcrypt work factor: each step doubles the time needed to hash, and to guess, a password. */
export const BCRYPT_SALT_ROUNDS = 10;

export const PASSWORD_MIN_LENGTH = 8;
/** bcrypt ignores everything after the first 72 bytes of a password. */
export const PASSWORD_MAX_LENGTH = 72;
