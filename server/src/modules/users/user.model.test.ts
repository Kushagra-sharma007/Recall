import { Error as MongooseError } from 'mongoose';

import { UserModel } from './user.model';

const validUser = {
  name: 'Rahul',
  email: 'rahul@test.com',
  passwordHash: 'hashed-password',
};

async function getInvalidFields(user: InstanceType<typeof UserModel>): Promise<string[]> {
  try {
    await user.validate();
    return [];
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return Object.keys(error.errors);
    }
    throw error;
  }
}

describe('UserModel', () => {
  it('starts a new user with the default settings', () => {
    const user = new UserModel(validUser);

    expect(user.settings).toMatchObject({
      dailyMinutes: 20,
      reminderEnabled: false,
      reminderTime: '09:00',
      weeklyReportEnabled: false,
      timeZone: 'Asia/Kolkata',
    });
  });

  it('marks a new user as not set up and with no streak', () => {
    const user = new UserModel(validUser);

    expect(user.isSetupComplete).toBe(false);
    expect(user.streak).toBe(0);
  });

  it('stores the email in lowercase without spaces', () => {
    const user = new UserModel({ ...validUser, email: '  Rahul@Test.com ' });

    expect(user.email).toBe('rahul@test.com');
  });

  it('accepts a valid user', async () => {
    const user = new UserModel(validUser);

    expect(await getInvalidFields(user)).toEqual([]);
  });

  it('requires a name, an email and a password hash', async () => {
    const user = new UserModel({});

    expect(await getInvalidFields(user)).toEqual(
      expect.arrayContaining(['name', 'email', 'passwordHash']),
    );
  });

  it('rejects daily minutes that are not an allowed option', async () => {
    const user = new UserModel({ ...validUser, settings: { dailyMinutes: 25 } });

    expect(await getInvalidFields(user)).toContain('settings.dailyMinutes');
  });

  it('rejects a reminder time that is not HH:mm', async () => {
    const user = new UserModel({ ...validUser, settings: { reminderTime: '9pm' } });

    expect(await getInvalidFields(user)).toContain('settings.reminderTime');
  });
});
