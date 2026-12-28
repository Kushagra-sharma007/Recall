import type { RevisitOption } from '../../common/constants/scheduling';
import { NotFoundError } from '../../common/errors/http-errors';
import type { Entity, StoredRecord } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import { AttemptModel, type AttemptRecord } from './attempt.model';

export type Attempt = Entity<AttemptRecord>;
export type NewAttempt = Omit<AttemptRecord, 'createdAt'>;

export interface IAttemptRepository {
  create(attempt: NewAttempt): Promise<Attempt>;
  /** The answers a learner gave from this moment on. */
  getSince(userId: string, moment: Date): Promise<Attempt[]>;
  getLast(questionId: string, userId: string): Promise<Attempt>;
  saveChosenOption(id: string, chosenOption: RevisitOption): Promise<void>;
  deleteForTopic(topicId: string): Promise<void>;
}

const ATTEMPT_ENTITY_NAME = 'Attempt';

export class AttemptRepository
  extends UserOwnedRepository<AttemptRecord>
  implements IAttemptRepository
{
  constructor() {
    super(AttemptModel, ATTEMPT_ENTITY_NAME);
  }

  async getLast(questionId: string, userId: string): Promise<Attempt> {
    const record = await this.model
      .findOne({ questionId, userId })
      .sort({ createdAt: -1 })
      .lean<StoredRecord<AttemptRecord>>();
    if (record === null) {
      throw new NotFoundError(this.entityName, questionId, 'questionId');
    }
    return this.toEntity(record);
  }

  async getSince(userId: string, moment: Date): Promise<Attempt[]> {
    const records = await this.model
      .find({ userId, createdAt: { $gte: moment } })
      .lean<StoredRecord<AttemptRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async saveChosenOption(id: string, chosenOption: RevisitOption): Promise<void> {
    await this.updateById(id, { chosenOption });
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
