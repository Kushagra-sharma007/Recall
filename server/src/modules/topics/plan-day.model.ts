import { model, Schema } from 'mongoose';

import { PLAN_DAY_STATUS, type PlanDayStatus } from '../../common/constants/topics';
import { CALENDAR_DATE_PATTERN, type CalendarDate } from '../../common/utils/calendar-date';
import type { Subtopic } from '../../core/planning/plan-sizer';

export interface PlanDayRecord {
  topicId: string;
  dayNumber: number;
  subtopics: Subtopic[];
  estimatedMinutes: number;
  status: PlanDayStatus;
  /** Missing until the lesson of the day is opened for the first time. */
  lessonId?: string;
  /** When a locked day opens. Missing until the day before it is completed. */
  unlockDate?: CalendarDate;
  /** The day after a low score, kept free to revise this day again. */
  revisionDate?: CalendarDate;
}

export const subtopicSchema = new Schema<Subtopic>(
  {
    title: { type: String, required: true },
    minutes: { type: Number, required: true },
  },
  { _id: false },
);

const planDaySchema = new Schema<PlanDayRecord>({
  topicId: { type: String, required: true },
  dayNumber: { type: Number, required: true },
  subtopics: { type: [subtopicSchema], required: true },
  estimatedMinutes: { type: Number, required: true },
  status: {
    type: String,
    enum: Object.values(PLAN_DAY_STATUS),
    default: PLAN_DAY_STATUS.LOCKED,
  },
  lessonId: { type: String },
  unlockDate: { type: String, match: CALENDAR_DATE_PATTERN },
  revisionDate: { type: String, match: CALENDAR_DATE_PATTERN },
});

planDaySchema.index({ topicId: 1, dayNumber: 1 }, { unique: true });
planDaySchema.index({ lessonId: 1 });

export const PlanDayModel = model<PlanDayRecord>('PlanDay', planDaySchema, 'planDays');
