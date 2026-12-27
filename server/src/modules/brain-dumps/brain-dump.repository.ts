import type { Entity, StoredRecord } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import { BrainDumpModel, type BrainDumpRecord } from './brain-dump.model';

export type BrainDump = Entity<BrainDumpRecord>;

export interface IBrainDumpRepository {
  create(brainDump: BrainDumpRecord): Promise<BrainDump>;
  getForUser(id: string, userId: string): Promise<BrainDump>;
  getForTopic(topicId: string): Promise<BrainDump[]>;
  deleteForTopic(topicId: string): Promise<void>;
}

const BRAIN_DUMP_ENTITY_NAME = 'Brain dump';

export class BrainDumpRepository
  extends UserOwnedRepository<BrainDumpRecord>
  implements IBrainDumpRepository
{
  constructor() {
    super(BrainDumpModel, BRAIN_DUMP_ENTITY_NAME);
  }

  async getForTopic(topicId: string): Promise<BrainDump[]> {
    const records = await this.model.find({ topicId }).lean<StoredRecord<BrainDumpRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
