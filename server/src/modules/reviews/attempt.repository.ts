import type { Entity } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import { AttemptModel, type AttemptRecord } from './attempt.model';

export type Attempt = Entity<AttemptRecord>;

export interface IAttemptRepository {
  create(attempt: AttemptRecord): Promise<Attempt>;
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

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
