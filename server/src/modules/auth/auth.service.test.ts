import { now } from 'mongoose';

import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../common/errors/http-errors';
import type { IPasswordHasher } from '../../infrastructure/security/password-hasher';
import type { ITokenService } from '../../infrastructure/security/token-service';
import type { UserRecord } from '../users/user.model';
import type { IUserRepository, User } from '../users/user.repository';
import { AuthService } from './auth.service';

const REGISTER_REQUEST = { name: 'Rahul', email: 'rahul@test.com', password: 'Password123' };
const LOGIN_REQUEST = { email: REGISTER_REQUEST.email, password: REGISTER_REQUEST.password };

class FakeUserRepository implements IUserRepository {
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
}

class FakePasswordHasher implements IPasswordHasher {
  hash(password: string): Promise<string> {
    return Promise.resolve(`hashed:${password}`);
  }

  matches(password: string, passwordHash: string): Promise<boolean> {
    return Promise.resolve(passwordHash === `hashed:${password}`);
  }
}

class FakeTokenService implements ITokenService {
  createToken(userId: string): string {
    return `token-for-${userId}`;
  }

  verifyToken(token: string): string {
    return token.replace('token-for-', '');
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
    streak: 0,
    createdAt,
    updatedAt: createdAt,
  };
}

function createAuthService(userRepository = new FakeUserRepository()): AuthService {
  return new AuthService(userRepository, new FakePasswordHasher(), new FakeTokenService());
}

describe('AuthService.register', () => {
  it('returns a token for the new user and an unfinished setup', async () => {
    const response = await createAuthService().register(REGISTER_REQUEST);

    expect(response).toEqual({ token: 'token-for-1', isSetupComplete: false });
  });

  it('stores the password hash, never the password', async () => {
    const userRepository = new FakeUserRepository();

    await createAuthService(userRepository).register(REGISTER_REQUEST);

    expect(userRepository.users[0]?.passwordHash).toBe('hashed:Password123');
  });

  it('rejects an email that is already registered with EMAIL_TAKEN', async () => {
    const authService = createAuthService();
    await authService.register(REGISTER_REQUEST);

    const registerAgain = authService.register(REGISTER_REQUEST);

    await expect(registerAgain).rejects.toBeInstanceOf(ConflictError);
    await expect(registerAgain).rejects.toMatchObject({ code: 'EMAIL_TAKEN' });
  });
});

describe('AuthService.login', () => {
  async function createServiceWithRegisteredUser(): Promise<AuthService> {
    const authService = createAuthService();
    await authService.register(REGISTER_REQUEST);
    return authService;
  }

  it('returns a token and the setup state for the right password', async () => {
    const authService = await createServiceWithRegisteredUser();

    const response = await authService.login(LOGIN_REQUEST);

    expect(response).toEqual({ token: 'token-for-1', isSetupComplete: false });
  });

  it('rejects a wrong password as invalid credentials', async () => {
    const authService = await createServiceWithRegisteredUser();

    const login = authService.login({ ...LOGIN_REQUEST, password: 'WrongPassword1' });

    await expect(login).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(login).rejects.toThrow('Invalid email or password');
  });

  it('rejects an unknown email with the same message as a wrong password', async () => {
    const authService = await createServiceWithRegisteredUser();

    const login = authService.login({ ...LOGIN_REQUEST, email: 'nobody@test.com' });

    await expect(login).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(login).rejects.toThrow('Invalid email or password');
  });
});
