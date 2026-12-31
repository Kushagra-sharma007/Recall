import { model, Schema } from 'mongoose';

import { CALENDAR_DATE_PATTERN, type CalendarDate } from '../../common/utils/calendar-date';

/** What a learner did on one day. It stays when a topic is deleted. */
export interface ActivityLogRecord {
  userId: string;
  date: CalendarDate;
  reviewsDone: number;
  lessonsDone: number;
}

const activityLogSchema = new Schema<ActivityLogRecord>({
  userId: { type: String, required: true },
  date: { type: String, match: CALENDAR_DATE_PATTERN, required: true },
  reviewsDone: { type: Number, default: 0 },
  lessonsDone: { type: Number, default: 0 },
});

activityLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export const ActivityLogModel = model<ActivityLogRecord>(
  'ActivityLog',
  activityLogSchema,
  'activityLogs',
);
