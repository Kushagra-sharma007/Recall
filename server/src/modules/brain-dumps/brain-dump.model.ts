import { model, Schema } from 'mongoose';

import type { ChecklistItem } from './brain-dump.types';

export interface BrainDumpRecord {
  userId: string;
  topicId: string;
  lessonId: string;
  /** Empty when the learner did not remember anything. */
  text: string;
  checklist: ChecklistItem[];
  scorePercent: number;
  isApproximate: boolean;
}

const checklistItemSchema = new Schema<ChecklistItem>(
  {
    keyPoint: { type: String, required: true },
    covered: { type: Boolean, required: true },
  },
  { _id: false },
);

const brainDumpSchema = new Schema<BrainDumpRecord>(
  {
    userId: { type: String, required: true },
    topicId: { type: String, required: true, index: true },
    lessonId: { type: String, required: true, unique: true },
    text: { type: String, default: '' },
    checklist: { type: [checklistItemSchema], required: true },
    scorePercent: { type: Number, required: true },
    isApproximate: { type: Boolean, required: true },
  },
  { timestamps: true },
);

export const BrainDumpModel = model<BrainDumpRecord>('BrainDump', brainDumpSchema, 'brainDumps');
