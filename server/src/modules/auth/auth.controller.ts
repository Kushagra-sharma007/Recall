import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import type { IAuthService } from './auth.service';
import type { AuthResponse, LoginRequest, RegisterRequest } from './auth.types';

/** A request whose body validateBody has already checked against the schema for TBody. */
type ValidatedRequest<TBody> = Request<Record<string, string>, AuthResponse, TBody>;

export class AuthController {
  constructor(private readonly authService: IAuthService) {}

  async register(
    request: ValidatedRequest<RegisterRequest>,
    response: Response<AuthResponse>,
  ): Promise<void> {
    const authResponse = await this.authService.register(request.body);
    response.status(HTTP_STATUS.CREATED).json(authResponse);
  }

  async login(
    request: ValidatedRequest<LoginRequest>,
    response: Response<AuthResponse>,
  ): Promise<void> {
    const authResponse = await this.authService.login(request.body);
    response.status(HTTP_STATUS.OK).json(authResponse);
  }
}
