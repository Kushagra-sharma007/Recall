import { NotFoundError } from '../../common/errors/http-errors';
import {
  BaseRepository,
  type Entity,
  type StoredRecord,
} from '../../common/repositories/base.repository';
import { PlanDayModel, type PlanDayRecord } from './plan-day.model';

export type PlanDay = Entity<PlanDayRecord>;

export interface IPlanDayRepository {
  createMany(days: PlanDayRecord[]): Promise<void>;
  /** The days of all these topics, in the order of their day numbers. */
  getForTopics(topicIds: string[]): Promise<PlanDay[]>;
  getDay(topicId: string, dayNumber: number): Promise<PlanDay>;
  setLesson(id: string, lessonId: string): Promise<void>;
  deleteForTopic(topicId: string): Promise<void>;
}

const PLAN_DAY_ENTITY_NAME = 'Plan day';

export class PlanDayRepository extends BaseRepository<PlanDayRecord> implements IPlanDayRepository {
  constructor() {
    super(PlanDayModel, PLAN_DAY_ENTITY_NAME);
  }

  async createMany(days: PlanDayRecord[]): Promise<void> {
    await this.model.insertMany(days);
  }

  async getForTopics(topicIds: string[]): Promise<PlanDay[]> {
    const records = await this.model
      .find({ topicId: { $in: topicIds } })
      .sort({ dayNumber: 1 })
      .lean<StoredRecord<PlanDayRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async getDay(topicId: string, dayNumber: number): Promise<PlanDay> {
    const record = await this.model
      .findOne({ topicId, dayNumber })
      .lean<StoredRecord<PlanDayRecord>>();
    if (record === null) {
      throw new NotFoundError(this.entityName, String(dayNumber), 'day number');
    }
    return this.toEntity(record);
  }

  async setLesson(id: string, lessonId: string): Promise<void> {
    await this.updateById(id, { lessonId });
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
