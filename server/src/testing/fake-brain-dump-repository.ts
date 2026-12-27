import { NotFoundError } from '../common/errors/http-errors';
import type { BrainDumpRecord } from '../modules/brain-dumps/brain-dump.model';
import type { BrainDump, IBrainDumpRepository } from '../modules/brain-dumps/brain-dump.repository';

export class FakeBrainDumpRepository implements IBrainDumpRepository {
  brainDumps: BrainDump[] = [];

  create(data: BrainDumpRecord): Promise<BrainDump> {
    const brainDump = { ...data, id: `brain-dump-${String(this.brainDumps.length + 1)}` };
    this.brainDumps.push(brainDump);
    return Promise.resolve(brainDump);
  }

  getForUser(id: string, userId: string): Promise<BrainDump> {
    const brainDump = this.brainDumps.find((candidate) => candidate.id === id);
    if (brainDump?.userId !== userId) {
      return Promise.reject(new NotFoundError('Brain dump', id));
    }
    return Promise.resolve(brainDump);
  }

  getForTopic(topicId: string): Promise<BrainDump[]> {
    return Promise.resolve(this.brainDumps.filter((brainDump) => brainDump.topicId === topicId));
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.brainDumps = this.brainDumps.filter((brainDump) => brainDump.topicId !== topicId);
    return Promise.resolve();
  }
}
