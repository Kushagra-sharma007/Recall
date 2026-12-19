import { ERROR_CODE } from '../../common/constants/error-codes';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../common/errors/http-errors';
import type { IPasswordHasher } from '../../infrastructure/security/password-hasher';
import type { ITokenService } from '../../infrastructure/security/token-service';
import type { IUserRepository, User } from '../users/user.repository';
import type { AuthResponse, LoginRequest, RegisterRequest } from './auth.types';

const EMAIL_TAKEN_MESSAGE = 'Email is already registered';
// One message for an unknown email and a wrong password, so nobody can probe which emails exist.
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

export interface IAuthService {
  register(request: RegisterRequest): Promise<AuthResponse>;
  login(request: LoginRequest): Promise<AuthResponse>;
}

export class AuthService implements IAuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService,
  ) {}

  async register(request: RegisterRequest): Promise<AuthResponse> {
    if (await this.userRepository.existsByEmail(request.email)) {
      throw new ConflictError(EMAIL_TAKEN_MESSAGE, ERROR_CODE.EMAIL_TAKEN);
    }
    const passwordHash = await this.passwordHasher.hash(request.password);
    const user = await this.userRepository.create({
      name: request.name,
      email: request.email,
      passwordHash,
    });
    return this.toAuthResponse(user);
  }

  async login(request: LoginRequest): Promise<AuthResponse> {
    const user = await this.getUserForLogin(request.email);
    const isPasswordCorrect = await this.passwordHasher.matches(
      request.password,
      user.passwordHash,
    );
    if (!isPasswordCorrect) {
      throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
    }
    return this.toAuthResponse(user);
  }

  private async getUserForLogin(email: string): Promise<User> {
    try {
      return await this.userRepository.getByEmail(email);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
      }
      throw error;
    }
  }

  private toAuthResponse(user: User): AuthResponse {
    return {
      token: this.tokenService.createToken(user.id),
      isSetupComplete: user.isSetupComplete,
    };
  }
}
