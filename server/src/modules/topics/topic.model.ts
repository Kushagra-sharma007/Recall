import { type InferSchemaType, model, Schema } from 'mongoose';

import { INPUT_TYPE, TOPIC_MODE } from '../../common/constants/topics';
import { CALENDAR_DATE_PATTERN } from '../../common/utils/calendar-date';

const topicSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    inputType: { type: String, enum: Object.values(INPUT_TYPE), required: true },
    // Only a topic that started from a link has it.
    sourceUrl: { type: String },
    mode: { type: String, enum: Object.values(TOPIC_MODE), required: true },
    minutesPerDay: { type: Number, required: true },
    targetDate: { type: String, match: CALENDAR_DATE_PATTERN },
  },
  { timestamps: true },
);

export type TopicRecord = InferSchemaType<typeof topicSchema>;

export const TopicModel = model('Topic', topicSchema);
