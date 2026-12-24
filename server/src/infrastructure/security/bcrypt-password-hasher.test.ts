import { BcryptPasswordHasher } from './bcrypt-password-hasher';

const PASSWORD = 'Password123';

describe('BcryptPasswordHasher', () => {
  const hasher = new BcryptPasswordHasher();

  it('never returns the password itself', async () => {
    const passwordHash = await hasher.hash(PASSWORD);

    expect(passwordHash).not.toBe(PASSWORD);
  });

  it('matches the password that was hashed', async () => {
    const passwordHash = await hasher.hash(PASSWORD);

    await expect(hasher.matches(PASSWORD, passwordHash)).resolves.toBe(true);
  });

  it('does not match a different password', async () => {
    const passwordHash = await hasher.hash(PASSWORD);

    await expect(hasher.matches('WrongPassword1', passwordHash)).resolves.toBe(false);
  });

  it('gives a different hash each time for the same password', async () => {
    const firstHash = await hasher.hash(PASSWORD);
    const secondHash = await hasher.hash(PASSWORD);

    expect(firstHash).not.toBe(secondHash);
  });
});
