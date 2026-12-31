import { model, Schema } from 'mongoose';

import { GRADE, type Grade } from '../../common/constants/grading';
import { REVISIT_OPTION, type RevisitOption } from '../../common/constants/scheduling';
import { CALENDAR_DATE_PATTERN, type CalendarDate } from '../../common/utils/calendar-date';

/** One answer of a learner to a question. */
export interface AttemptRecord {
  userId: string;
  topicId: string;
  questionId: string;
  /** The chosen option or the written text. Missing when the learner did not know. */
  answer?: string;
  grade: Grade;
  matchPercent: number;
  /** The recommended date. The date a learner chose instead is saved on the question. */
  nextReviewDate: CalendarDate;
  /** Missing until the learner chooses a review date. */
  chosenOption?: RevisitOption;
  createdAt: Date;
}

const attemptSchema = new Schema<AttemptRecord>(
  {
    userId: { type: String, required: true, index: true },
    topicId: { type: String, required: true, index: true },
    questionId: { type: String, required: true, index: true },
    answer: { type: String },
    grade: { type: String, enum: Object.values(GRADE), required: true },
    matchPercent: { type: Number, required: true },
    nextReviewDate: { type: String, match: CALENDAR_DATE_PATTERN, required: true },
    chosenOption: { type: String, enum: Object.values(REVISIT_OPTION) },
  },
  { timestamps: true },
);

export const AttemptModel = model<AttemptRecord>('Attempt', attemptSchema);
