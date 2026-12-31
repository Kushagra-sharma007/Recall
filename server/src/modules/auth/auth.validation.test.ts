import { loginSchema, registerSchema } from './auth.validation';

const VALID_REGISTER = { name: 'Rahul', email: 'rahul@test.com', password: 'Password123' };

describe('registerSchema', () => {
  it('accepts a valid request', () => {
    expect(registerSchema.safeParse(VALID_REGISTER).success).toBe(true);
  });

  it('trims the name and the email', () => {
    const result = registerSchema.parse({
      ...VALID_REGISTER,
      name: '  Rahul ',
      email: ' rahul@test.com ',
    });

    expect(result).toMatchObject({ name: 'Rahul', email: 'rahul@test.com' });
  });

  it('rejects a password shorter than 8 characters', () => {
    expect(registerSchema.safeParse({ ...VALID_REGISTER, password: 'Pass123' }).success).toBe(
      false,
    );
  });

  it('accepts a password of 72 characters and rejects a longer one', () => {
    const longestPassword = 'a'.repeat(72);

    expect(registerSchema.safeParse({ ...VALID_REGISTER, password: longestPassword }).success).toBe(
      true,
    );
    expect(
      registerSchema.safeParse({ ...VALID_REGISTER, password: `${longestPassword}a` }).success,
    ).toBe(false);
  });

  it('counts the bytes of a password, because one character can have more than one', () => {
    const request = { ...VALID_REGISTER, password: 'पासवर्ड'.repeat(4) };

    expect(request.password.length).toBeLessThan(72);
    expect(registerSchema.safeParse(request).success).toBe(false);
  });

  it('rejects an invalid email', () => {
    expect(registerSchema.safeParse({ ...VALID_REGISTER, email: 'rahul' }).success).toBe(false);
  });

  it('rejects an empty name', () => {
    expect(registerSchema.safeParse({ ...VALID_REGISTER, name: '   ' }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('rejects an empty password', () => {
    expect(loginSchema.safeParse({ email: 'rahul@test.com', password: '' }).success).toBe(false);
  });

  it('still accepts a long password, so accounts made before the limit can log in', () => {
    const request = { email: 'rahul@test.com', password: 'a'.repeat(100) };

    expect(loginSchema.safeParse(request).success).toBe(true);
  });
});
