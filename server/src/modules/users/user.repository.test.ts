import { ERROR_CODE } from '../../common/constants/error-codes';
import { UserModel } from './user.model';
import { UserRepository } from './user.repository';

const NEW_USER = { name: 'Rahul', email: 'rahul@test.com', passwordHash: 'hashed-password' };

function makeDatabaseFailWith(error: Error): void {
  jest.spyOn(UserModel, 'create').mockRejectedValue(error);
}

describe('UserRepository.create', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('reports EMAIL_TAKEN when another sign up saved the same email first', async () => {
    makeDatabaseFailWith(Object.assign(new Error('E11000 duplicate key'), { code: 11000 }));

    await expect(new UserRepository().create(NEW_USER)).rejects.toMatchObject({
      code: ERROR_CODE.EMAIL_TAKEN,
    });
  });

  it('does not hide other database errors', async () => {
    const databaseError = new Error('Connection lost');
    makeDatabaseFailWith(databaseError);

    await expect(new UserRepository().create(NEW_USER)).rejects.toBe(databaseError);
  });
});
