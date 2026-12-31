import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { NotFoundError } from '../../common/errors/http-errors';
import {
  BaseRepository,
  type Entity,
  type StoredRecord,
} from '../../common/repositories/base.repository';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { DayCounts } from './count-days';
import { PlanDayModel, type PlanDayRecord } from './plan-day.model';

export type PlanDay = Entity<PlanDayRecord>;

export interface IPlanDayRepository {
  createMany(days: PlanDayRecord[]): Promise<void>;
  /** The days of all these topics, in the order of their day numbers. */
  getForTopics(topicIds: string[]): Promise<PlanDay[]>;
  /** How many days each of these topics has, by topic id. */
  countByTopic(topicIds: string[]): Promise<Map<string, DayCounts>>;
  getDay(topicId: string, dayNumber: number): Promise<PlanDay>;
  /** The day that was studied with this lesson. */
  getForLesson(lessonId: string): Promise<PlanDay>;
  setLesson(id: string, lessonId: string): Promise<void>;
  complete(id: string, revisionDate?: CalendarDate): Promise<void>;
  /** Changes nothing when the plan has no such day, because the last day has no next one. */
  setUnlockDate(topicId: string, dayNumber: number, unlockDate: CalendarDate): Promise<void>;
  deleteMany(ids: string[]): Promise<void>;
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

  async countByTopic(topicIds: string[]): Promise<Map<string, DayCounts>> {
    const counts = await this.model.aggregate<DayCounts & { _id: string }>([
      { $match: { topicId: { $in: topicIds } } },
      {
        $group: {
          _id: '$topicId',
          completedDays: {
            $sum: { $cond: [{ $eq: ['$status', PLAN_DAY_STATUS.COMPLETED] }, 1, 0] },
          },
          totalDays: { $sum: 1 },
        },
      },
    ]);
    return new Map(counts.map(({ _id: topicId, ...dayCounts }) => [topicId, dayCounts]));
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

  async getForLesson(lessonId: string): Promise<PlanDay> {
    const record = await this.model.findOne({ lessonId }).lean<StoredRecord<PlanDayRecord>>();
    if (record === null) {
      throw new NotFoundError(this.entityName, lessonId, 'lesson');
    }
    return this.toEntity(record);
  }

  async setLesson(id: string, lessonId: string): Promise<void> {
    await this.updateById(id, { lessonId });
  }

  async complete(id: string, revisionDate?: CalendarDate): Promise<void> {
    await this.updateById(id, { status: PLAN_DAY_STATUS.COMPLETED, revisionDate });
  }

  async setUnlockDate(topicId: string, dayNumber: number, unlockDate: CalendarDate): Promise<void> {
    await this.model.updateOne({ topicId, dayNumber }, { unlockDate });
  }

  async deleteMany(ids: string[]): Promise<void> {
    await this.model.deleteMany({ _id: { $in: ids } });
  }

  async deleteForTopic(topicId: string): Promise<void> {
    await this.model.deleteMany({ topicId });
  }
}
