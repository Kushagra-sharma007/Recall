import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { ISessionService } from './session.service';
import type { TodaySession } from './session.types';

export class SessionController {
  constructor(private readonly sessionService: ISessionService) {}

  async getToday(request: Request, response: Response<TodaySession>): Promise<void> {
    const session = await this.sessionService.getTodaySession(getAuthenticatedUserId(request));
    response.status(HTTP_STATUS.OK).json(session);
  }
}
