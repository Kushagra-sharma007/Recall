import { type InferSchemaType, model, Schema } from 'mongoose';

import {
  DAILY_MINUTES_OPTIONS,
  DEFAULT_SETTINGS,
  REMINDER_TIME_PATTERN,
} from '../../common/constants/settings';
import { CALENDAR_DATE_PATTERN } from '../../common/utils/calendar-date';

const settingsSchema = new Schema(
  {
    dailyMinutes: {
      type: Number,
      enum: [...DAILY_MINUTES_OPTIONS],
      default: DEFAULT_SETTINGS.dailyMinutes,
    },
    reminderEnabled: { type: Boolean, default: DEFAULT_SETTINGS.reminderEnabled },
    reminderTime: {
      type: String,
      match: REMINDER_TIME_PATTERN,
      default: DEFAULT_SETTINGS.reminderTime,
    },
    weeklyReportEnabled: { type: Boolean, default: DEFAULT_SETTINGS.weeklyReportEnabled },
    timeZone: { type: String, default: DEFAULT_SETTINGS.timeZone },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    isSetupComplete: { type: Boolean, default: false },
    settings: { type: settingsSchema, default: () => ({}) },
    // Both are missing until the learner studies for the first time.
    streak: { type: Number },
    lastActiveDate: { type: String, match: CALENDAR_DATE_PATTERN },
    // Both are missing until the first email of their kind.
    lastReminderSentAt: { type: Date },
    lastWeeklyReportAt: { type: Date },
  },
  { timestamps: true },
);

export type UserRecord = InferSchemaType<typeof userSchema>;

export const UserModel = model('User', userSchema);
