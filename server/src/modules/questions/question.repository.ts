import type { Entity, StoredRecord } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import type { CalendarDate } from '../../common/utils/calendar-date';
import { QuestionModel, type QuestionRecord } from './question.model';

export type Question = Entity<QuestionRecord>;

export interface IQuestionRepository {
  createMany(questions: QuestionRecord[]): Promise<void>;
  /** The questions of a lesson, in the order of its key points. */
  getForLesson(lessonId: string): Promise<Question[]>;
  /** The questions of a learner whose next review is after the date. */
  getScheduledAfter(userId: string, date: CalendarDate): Promise<Question[]>;
  deleteForTopic(topicId: string): Promise<void>;
}

const QUESTION_ENTITY_NAME = 'Question';

export class QuestionRepository
  extends UserOwnedRepository<QuestionRecord>
  implements IQuestionRepository
{
  constructor() {
    super(QuestionModel, QUESTION_ENTITY_NAME);
  }

  async createMany(questions: QuestionRecord[]): Promise<void> {
    await this.model.insertMany(questions);
  }

  async getForLesson(lessonId: string): Promise<Question[]> {
    const records = await this.model
      .find({ lessonId })
      .sort({ keyPointIndex: 1 })
      .lean<StoredRecord<QuestionRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async getScheduledAfter(userId: string, date: CalendarDate): Promise<Question[]> {
    const records = await this.model
      .find({ userId, nextReviewDate: { $gt: date } })
      .lean<StoredRecord<QuestionRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
