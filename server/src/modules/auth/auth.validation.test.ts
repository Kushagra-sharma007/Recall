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
});
