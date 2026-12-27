import { model, Schema } from 'mongoose';

import type { LessonSource } from './lesson.types';

export interface LessonRecord {
  userId: string;
  topicId: string;
  title: string;
  overview: string;
  keyPoints: string[];
  example: string;
  commonMistakes: string[];
  sources: LessonSource[];
  /** Set when the learner has written what they remember. */
  brainDumpId?: string;
}

const sourceSchema = new Schema<LessonSource>(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false },
);

const lessonSchema = new Schema<LessonRecord>(
  {
    userId: { type: String, required: true },
    topicId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    overview: { type: String, required: true },
    keyPoints: { type: [String], required: true },
    example: { type: String, required: true },
    commonMistakes: { type: [String], required: true },
    sources: { type: [sourceSchema], required: true },
    brainDumpId: { type: String },
  },
  { timestamps: true },
);

export const LessonModel = model<LessonRecord>('Lesson', lessonSchema);
