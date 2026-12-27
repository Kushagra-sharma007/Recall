import { model, Schema } from 'mongoose';

import { ANALYSIS_TTL_SECONDS, INPUT_TYPE, type InputType } from '../../common/constants/topics';
import type { Subtopic } from '../../core/planning/plan-sizer';
import { subtopicSchema } from './plan-day.model';

export interface TopicAnalysisRecord {
  userId: string;
  title: string;
  inputType: InputType;
  subtopics: Subtopic[];
  createdAt: Date;
}

const topicAnalysisSchema = new Schema<TopicAnalysisRecord>({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  inputType: { type: String, enum: Object.values(INPUT_TYPE), required: true },
  subtopics: { type: [subtopicSchema], required: true },
  createdAt: { type: Date, default: Date.now, expires: ANALYSIS_TTL_SECONDS },
});

export const TopicAnalysisModel = model<TopicAnalysisRecord>(
  'TopicAnalysis',
  topicAnalysisSchema,
  'topicAnalyses',
);
