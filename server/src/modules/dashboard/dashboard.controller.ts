import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { IDashboardService } from './dashboard.service';
import type { Dashboard } from './dashboard.types';

export class DashboardController {
  constructor(private readonly dashboardService: IDashboardService) {}

  async get(request: Request, response: Response<Dashboard>): Promise<void> {
    const dashboard = await this.dashboardService.getDashboard(getAuthenticatedUserId(request));
    response.status(HTTP_STATUS.OK).json(dashboard);
  }
}
