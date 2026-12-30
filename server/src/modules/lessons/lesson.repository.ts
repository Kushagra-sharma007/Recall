import type { Entity, StoredRecord } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import { LessonModel, type LessonRecord } from './lesson.model';

export type Lesson = Entity<LessonRecord>;

export interface ILessonRepository {
  create(lesson: LessonRecord): Promise<Lesson>;
  getForUser(id: string, userId: string): Promise<Lesson>;
  /** All lessons of a topic, the oldest first. */
  getForTopic(topicId: string): Promise<Lesson[]>;
  setBrainDump(id: string, brainDumpId: string): Promise<void>;
  deleteForTopic(topicId: string): Promise<void>;
}

const LESSON_ENTITY_NAME = 'Lesson';

export class LessonRepository
  extends UserOwnedRepository<LessonRecord>
  implements ILessonRepository
{
  constructor() {
    super(LessonModel, LESSON_ENTITY_NAME);
  }

  async getForTopic(topicId: string): Promise<Lesson[]> {
    const records = await this.model
      .find({ topicId })
      .sort({ _id: 1 })
      .lean<StoredRecord<LessonRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async setBrainDump(id: string, brainDumpId: string): Promise<void> {
    await this.updateById(id, { brainDumpId });
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
