import { model, Schema } from 'mongoose';

import { GRADE, type Grade } from '../../common/constants/grading';
import { QUESTION_TYPE, type QuestionType } from '../../common/constants/questions';
import { CALENDAR_DATE_PATTERN, type CalendarDate } from '../../common/utils/calendar-date';
import type { QuestionOption } from './question.types';

export interface QuestionRecord {
  userId: string;
  topicId: string;
  lessonId: string;
  /** Which key point of the lesson the question is about, counted from 0. */
  keyPointIndex: number;
  type: QuestionType;
  text: string;
  explanation: string;
  /** Only an MCQ has options. */
  options?: QuestionOption[];
  correctOptionId?: string;
  /** Only a short answer has a model answer. */
  modelAnswer?: string;
  answerPoints?: string[];
  reviewStep: number;
  nextReviewDate: CalendarDate;
  /** The last grade and its date are missing until the first review. */
  lastGrade?: Grade;
  lastReviewDate?: CalendarDate;
  /** Missing until the learner stars the question for the first time. */
  isStarred?: boolean;
  createdAt: Date;
}

const optionSchema = new Schema<QuestionOption>(
  {
    optionId: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false },
);

const questionSchema = new Schema<QuestionRecord>(
  {
    userId: { type: String, required: true },
    topicId: { type: String, required: true, index: true },
    lessonId: { type: String, required: true },
    keyPointIndex: { type: Number, required: true },
    type: { type: String, enum: Object.values(QUESTION_TYPE), required: true },
    text: { type: String, required: true },
    explanation: { type: String, required: true },
    // Without this default Mongoose saves an empty list for the other question type.
    options: { type: [optionSchema], default: undefined },
    correctOptionId: { type: String },
    modelAnswer: { type: String },
    answerPoints: { type: [String], default: undefined },
    reviewStep: { type: Number, required: true },
    nextReviewDate: { type: String, match: CALENDAR_DATE_PATTERN, required: true },
    lastGrade: { type: String, enum: Object.values(GRADE) },
    lastReviewDate: { type: String, match: CALENDAR_DATE_PATTERN },
    isStarred: { type: Boolean },
  },
  { timestamps: true },
);

questionSchema.index({ userId: 1, nextReviewDate: 1 });
questionSchema.index({ lessonId: 1, keyPointIndex: 1 }, { unique: true });

export const QuestionModel = model<QuestionRecord>('Question', questionSchema);
