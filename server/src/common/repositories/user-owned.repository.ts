import { NotFoundError } from '../errors/http-errors';
import { BaseRepository, type Entity, type StoredRecord } from './base.repository';

/** A repository for records that belong to one learner, who is the only one allowed to see them. */
export abstract class UserOwnedRepository<
  TRecord extends { userId: string },
> extends BaseRepository<TRecord> {
  /** The record of another learner is "not found" too, so nobody learns that it exists. */
  async getForUser(id: string, userId: string): Promise<Entity<TRecord>> {
    this.ensureValidId(id);
    const record = await this.model
      .findOne()
      .where({ _id: id, userId })
      .lean<StoredRecord<TRecord>>();
    return this.toFoundEntity(record, id);
  }

  async deleteForUser(id: string, userId: string): Promise<void> {
    this.ensureValidId(id);
    const { deletedCount } = await this.model.deleteOne().where({ _id: id, userId });
    if (deletedCount === 0) {
      throw new NotFoundError(this.entityName, id);
    }
  }
}
