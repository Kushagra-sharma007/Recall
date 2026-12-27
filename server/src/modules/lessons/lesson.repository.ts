import type { Entity } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import { LessonModel, type LessonRecord } from './lesson.model';

export type Lesson = Entity<LessonRecord>;

export interface ILessonRepository {
  create(lesson: LessonRecord): Promise<Lesson>;
  getForUser(id: string, userId: string): Promise<Lesson>;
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

  async setBrainDump(id: string, brainDumpId: string): Promise<void> {
    await this.updateById(id, { brainDumpId });
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
