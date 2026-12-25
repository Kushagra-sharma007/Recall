import { isObjectIdOrHexString, type Model, type Types, type UpdateQuery } from 'mongoose';

import { NotFoundError } from '../errors/http-errors';

/** A stored record as plain data, with its id as a string instead of a Mongoose ObjectId. */
export type Entity<TRecord> = TRecord & { id: string };

/** A record as MongoDB returns it, before toEntity turns _id into id. */
export type StoredRecord<TRecord> = TRecord & { _id: Types.ObjectId };

/**
 * Data access shared by every repository. Results are plain objects, so Mongoose
 * never leaks into services; a missing record throws NotFoundError instead of returning null.
 */
export abstract class BaseRepository<TRecord> {
  protected constructor(
    protected readonly model: Model<TRecord>,
    protected readonly entityName: string,
  ) {}

  async create(data: Partial<TRecord>): Promise<Entity<TRecord>> {
    const document = await this.model.create(data);
    return this.toEntity(document.toObject<StoredRecord<TRecord>>());
  }

  async getById(id: string): Promise<Entity<TRecord>> {
    this.ensureValidId(id);
    const record = await this.model.findById(id).lean<StoredRecord<TRecord>>();
    return this.toFoundEntity(record, id);
  }

  protected async updateById(id: string, update: UpdateQuery<TRecord>): Promise<Entity<TRecord>> {
    this.ensureValidId(id);
    const record = await this.model
      .findByIdAndUpdate(id, update, { returnDocument: 'after', runValidators: true })
      .lean<StoredRecord<TRecord>>();
    return this.toFoundEntity(record, id);
  }

  protected toEntity(record: StoredRecord<TRecord>): Entity<TRecord> {
    const { _id: objectId, ...fields } = record;
    return { ...(fields as TRecord), id: objectId.toString() };
  }

  // A malformed id would make Mongoose throw a CastError (500); it simply matches no record.
  protected ensureValidId(id: string): void {
    if (!isObjectIdOrHexString(id)) {
      throw new NotFoundError(this.entityName, id);
    }
  }

  protected toFoundEntity(record: StoredRecord<TRecord> | null, id: string): Entity<TRecord> {
    if (record === null) {
      throw new NotFoundError(this.entityName, id);
    }
    return this.toEntity(record);
  }
}
