import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { NotFoundError } from '../../common/errors/http-errors';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { SettingsService } from './settings.service';
import type { Settings } from './settings.types';

const NEW_SETTINGS: Settings = {
  dailyMinutes: 45,
  reminderEnabled: false,
  reminderTime: '07:30',
  weeklyReportEnabled: false,
  timeZone: 'Europe/London',
};

async function createServiceWithUser(): Promise<{
  service: SettingsService;
  userRepository: FakeUserRepository;
  userId: string;
}> {
  const userRepository = new FakeUserRepository();
  const user = await userRepository.create({ name: 'Rahul', email: 'rahul@test.com' });
  return { service: new SettingsService(userRepository), userRepository, userId: user.id };
}

describe('SettingsService.getSettings', () => {
  it('returns the default settings of a new user', async () => {
    const { service, userId } = await createServiceWithUser();

    expect(await service.getSettings(userId)).toEqual(DEFAULT_SETTINGS);
  });

  it('throws NotFoundError for an unknown user', async () => {
    const { service } = await createServiceWithUser();

    await expect(service.getSettings('unknown')).rejects.toThrow(NotFoundError);
  });
});

describe('SettingsService.updateSettings', () => {
  it('saves and returns the new settings', async () => {
    const { service, userId } = await createServiceWithUser();

    expect(await service.updateSettings(userId, NEW_SETTINGS)).toEqual(NEW_SETTINGS);
    expect(await service.getSettings(userId)).toEqual(NEW_SETTINGS);
  });

  it('marks the setup as complete', async () => {
    const { service, userRepository, userId } = await createServiceWithUser();

    await service.updateSettings(userId, NEW_SETTINGS);

    expect((await userRepository.getById(userId)).isSetupComplete).toBe(true);
  });
});
