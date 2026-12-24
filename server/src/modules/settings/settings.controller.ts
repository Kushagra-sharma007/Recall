import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { ISettingsService } from './settings.service';
import type { Settings } from './settings.types';

type UpdateSettingsHttpRequest = Request<Record<string, string>, Settings, Settings>;

export class SettingsController {
  constructor(private readonly settingsService: ISettingsService) {}

  async get(request: Request, response: Response<Settings>): Promise<void> {
    const settings = await this.settingsService.getSettings(getAuthenticatedUserId(request));
    response.status(HTTP_STATUS.OK).json(settings);
  }

  async update(request: UpdateSettingsHttpRequest, response: Response<Settings>): Promise<void> {
    const settings = await this.settingsService.updateSettings(
      getAuthenticatedUserId(request),
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(settings);
  }
}
