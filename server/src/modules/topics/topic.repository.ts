import { NotFoundError } from '../../common/errors/http-errors';
import type { Entity, StoredRecord } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import { TopicModel, type TopicRecord } from './topic.model';

export type Topic = Entity<TopicRecord>;

export interface ITopicRepository {
  create(data: Partial<TopicRecord>): Promise<Topic>;
  getForUser(id: string, userId: string): Promise<Topic>;
  /** The newest topic comes first. */
  getAllForUser(userId: string): Promise<Topic[]>;
  deleteForUser(id: string, userId: string): Promise<void>;
}

const TOPIC_ENTITY_NAME = 'Topic';

export class TopicRepository extends UserOwnedRepository<TopicRecord> implements ITopicRepository {
  constructor() {
    super(TopicModel, TOPIC_ENTITY_NAME);
  }

  async getAllForUser(userId: string): Promise<Topic[]> {
    const records = await this.model
      .find({ userId })
      .sort({ createdAt: -1 })
      .lean<StoredRecord<TopicRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async deleteForUser(id: string, userId: string): Promise<void> {
    this.ensureValidId(id);
    const { deletedCount } = await this.model.deleteOne({ _id: id, userId });
    if (deletedCount === 0) {
      throw new NotFoundError(this.entityName, id);
    }
  }
}
