import type { InputType, TopicMode } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { SizedDay, Subtopic } from '../../core/planning/plan-sizer';

export interface AnalyzeTopicRequest {
  input: string;
}

export interface TopicAnalysis {
  /** Sent back to create the topic, so the client never sends the plan itself. */
  analysisId: string;
  inputType: InputType;
  suggestedMode: TopicMode;
  totalMinutes: number;
  minutesPerDay: number;
  suggestedDays: number;
  endDate: CalendarDate;
  subtopics: readonly Subtopic[];
  days: readonly SizedDay[];
}

export interface CreateTopicRequest {
  analysisId: string;
  mode: TopicMode;
  targetDate?: CalendarDate;
  /** The learner's daily study time is used when it is left out. */
  minutesPerDay?: number;
}

export interface CreatedTopic {
  topicId: string;
}
