import { model, Schema } from 'mongoose';

import { ANALYSIS_TTL_SECONDS, INPUT_TYPE, type InputType } from '../../common/constants/topics';
import type { Subtopic } from '../../core/planning/plan-sizer';
import { type LinkSection, linkSectionSchema } from './link-content.model';
import { subtopicSchema } from './plan-day.model';

export interface TopicAnalysisRecord {
  userId: string;
  title: string;
  inputType: InputType;
  subtopics: Subtopic[];
  /** Only a link has an address and the text of its sections. */
  sourceUrl?: string;
  sections?: LinkSection[];
  createdAt: Date;
}

const topicAnalysisSchema = new Schema<TopicAnalysisRecord>({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  inputType: { type: String, enum: Object.values(INPUT_TYPE), required: true },
  subtopics: { type: [subtopicSchema], required: true },
  sourceUrl: { type: String },
  sections: { type: [linkSectionSchema], default: undefined },
  createdAt: { type: Date, default: Date.now, expires: ANALYSIS_TTL_SECONDS },
});

export const TopicAnalysisModel = model<TopicAnalysisRecord>(
  'TopicAnalysis',
  topicAnalysisSchema,
  'topicAnalyses',
);
