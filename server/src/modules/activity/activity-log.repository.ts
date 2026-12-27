import {
  BaseRepository,
  type Entity,
  type StoredRecord,
} from '../../common/repositories/base.repository';
import type { CalendarDate } from '../../common/utils/calendar-date';
import { ActivityLogModel, type ActivityLogRecord } from './activity-log.model';

export type ActivityLog = Entity<ActivityLogRecord>;

export interface IActivityLogRepository {
  /** Adds the counts to the day of the learner. The first activity of a day creates it. */
  addToDay(activity: ActivityLogRecord): Promise<void>;
  /** The days with activity from this date on, the oldest first. */
  getSince(userId: string, date: CalendarDate): Promise<ActivityLog[]>;
}

const ACTIVITY_LOG_ENTITY_NAME = 'Activity log';

export class ActivityLogRepository
  extends BaseRepository<ActivityLogRecord>
  implements IActivityLogRepository
{
  constructor() {
    super(ActivityLogModel, ACTIVITY_LOG_ENTITY_NAME);
  }

  async addToDay({ userId, date, ...counts }: ActivityLogRecord): Promise<void> {
    await this.model.updateOne({ userId, date }, { $inc: counts }, { upsert: true });
  }

  async getSince(userId: string, date: CalendarDate): Promise<ActivityLog[]> {
    const records = await this.model
      .find({ userId, date: { $gte: date } })
      .sort({ date: 1 })
      .lean<StoredRecord<ActivityLogRecord>[]>();
    return records.map((record) => this.toEntity(record));
  }
}
