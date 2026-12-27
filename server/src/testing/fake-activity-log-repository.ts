import type { CalendarDate } from '../common/utils/calendar-date';
import type { ActivityLogRecord } from '../modules/activity/activity-log.model';
import type {
  ActivityLog,
  IActivityLogRepository,
} from '../modules/activity/activity-log.repository';

export class FakeActivityLogRepository implements IActivityLogRepository {
  readonly logs: ActivityLog[] = [];

  addToDay(activity: ActivityLogRecord): Promise<void> {
    const { userId, date, reviewsDone, lessonsDone } = activity;
    const log = this.logs.find((saved) => saved.userId === userId && saved.date === date);
    if (log === undefined) {
      this.logs.push({ ...activity, id: `activity-log-${String(this.logs.length + 1)}` });
    } else {
      log.reviewsDone += reviewsDone;
      log.lessonsDone += lessonsDone;
    }
    return Promise.resolve();
  }

  getSince(userId: string, date: CalendarDate): Promise<ActivityLog[]> {
    return Promise.resolve(this.logs.filter((log) => log.userId === userId && log.date >= date));
  }
}
