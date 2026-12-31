import { isObjectIdOrHexString } from 'mongoose';

import type { Entity, StoredRecord } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { PlannedQuestions } from './planned-minutes';
import { QuestionModel, type QuestionRecord } from './question.model';
import type { QuestionContent } from './question.types';

export type SavedQuestion = Entity<QuestionRecord>;
export type NewQuestion = Omit<QuestionRecord, 'createdAt'>;
/** The part of a question that changes with every review. */
export type ReviewState = Pick<
  QuestionRecord,
  'reviewStep' | 'nextReviewDate' | 'lastGrade' | 'lastReviewDate'
>;

export interface IQuestionRepository {
  createMany(questions: NewQuestion[]): Promise<void>;
  getForUser(id: string, userId: string): Promise<SavedQuestion>;
  getAllForUser(userId: string): Promise<SavedQuestion[]>;
  /** Leaves out the ids of questions that do not exist or belong to another learner. */
  getManyForUser(ids: string[], userId: string): Promise<SavedQuestion[]>;
  /** The questions of a lesson, in the order of its key points. */
  getForLesson(lessonId: string): Promise<SavedQuestion[]>;
  /** The questions of a learner whose next review is after the date. */
  getScheduledAfter(userId: string, date: CalendarDate): Promise<SavedQuestion[]>;
  /** How many of them there are on each date, for each question type. */
  countScheduledAfter(userId: string, date: CalendarDate): Promise<PlannedQuestions[]>;
  saveReviewState(id: string, reviewState: ReviewState): Promise<void>;
  saveIsStarred(id: string, isStarred: boolean): Promise<void>;
  saveContent(id: string, content: QuestionContent): Promise<void>;
  deleteForUser(id: string, userId: string): Promise<void>;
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

  async createMany(questions: NewQuestion[]): Promise<void> {
    await this.model.insertMany(questions);
  }

  async getAllForUser(userId: string): Promise<SavedQuestion[]> {
    const records = await this.model.find({ userId }).lean<StoredRecord<QuestionRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async getManyForUser(ids: string[], userId: string): Promise<SavedQuestion[]> {
    const validIds = ids.filter((id) => isObjectIdOrHexString(id));
    const records = await this.model
      .find({ _id: { $in: validIds }, userId })
      .lean<StoredRecord<QuestionRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async getForLesson(lessonId: string): Promise<SavedQuestion[]> {
    const records = await this.model
      .find({ lessonId })
      .sort({ keyPointIndex: 1 })
      .lean<StoredRecord<QuestionRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async getScheduledAfter(userId: string, date: CalendarDate): Promise<SavedQuestion[]> {
    const records = await this.model
      .find({ userId, nextReviewDate: { $gt: date } })
      .lean<StoredRecord<QuestionRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  countScheduledAfter(userId: string, date: CalendarDate): Promise<PlannedQuestions[]> {
    return this.model
      .aggregate<PlannedQuestions>([
        { $match: { userId, nextReviewDate: { $gt: date } } },
        {
          $group: {
            _id: { nextReviewDate: '$nextReviewDate', type: '$type' },
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            nextReviewDate: '$_id.nextReviewDate',
            type: '$_id.type',
            count: 1,
          },
        },
      ])
      .exec();
  }

  async saveReviewState(id: string, reviewState: ReviewState): Promise<void> {
    await this.updateById(id, reviewState);
  }

  async saveIsStarred(id: string, isStarred: boolean): Promise<void> {
    await this.updateById(id, { isStarred });
  }

  async saveContent(id: string, content: QuestionContent): Promise<void> {
    await this.updateById(id, content);
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
