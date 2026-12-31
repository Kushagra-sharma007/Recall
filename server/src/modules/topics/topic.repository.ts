import type { Entity, StoredRecord } from '../../common/repositories/base.repository';
import { UserOwnedRepository } from '../../common/repositories/user-owned.repository';
import type { CalendarDate } from '../../common/utils/calendar-date';
import { TopicModel, type TopicRecord } from './topic.model';

export type Topic = Entity<TopicRecord>;
export type NewTopic = Omit<TopicRecord, 'createdAt' | 'updatedAt'>;
export type TopicPlan = Pick<TopicRecord, 'mode' | 'minutesPerDay'>;

export interface ITopicRepository {
  create(topic: NewTopic): Promise<Topic>;
  getForUser(id: string, userId: string): Promise<Topic>;
  /** The newest topic comes first. */
  getAllForUser(userId: string): Promise<Topic[]>;
  savePlan(id: string, plan: TopicPlan): Promise<void>;
  /** Without a date the saved one is removed. */
  saveTargetDate(id: string, targetDate?: CalendarDate): Promise<void>;
  deleteForUser(id: string, userId: string): Promise<void>;
}

const TOPIC_ENTITY_NAME = 'Topic';

export class TopicRepository extends UserOwnedRepository<TopicRecord> implements ITopicRepository {
  constructor() {
    super(TopicModel, TOPIC_ENTITY_NAME);
  }

  async getAllForUser(userId: string): Promise<Topic[]> {
    const records = await this.model
      .find({ userId })
      .sort({ createdAt: -1 })
      .lean<StoredRecord<TopicRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }

  async savePlan(id: string, plan: TopicPlan): Promise<void> {
    await this.updateById(id, plan);
  }

  async saveTargetDate(id: string, targetDate?: CalendarDate): Promise<void> {
    await this.updateById(
      id,
      targetDate === undefined ? { $unset: { targetDate: true } } : { targetDate },
    );
  }
}
