import type { TOPIC_MODE } from '@/constants/topics';

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];

export interface Subtopic {
  title: string;
  minutes: number;
}

export interface SizedDay {
  dayNumber: number;
  minutes: number;
  subtopics: Subtopic[];
}

export interface AnalyzeTopicRequest {
  input: string;
}

/** The plan for one choice of minutes per day. */
export interface PlanPreview {
  minutesPerDay: number;
  suggestedDays: number;
  endDate: string;
  days: SizedDay[];
}

export interface TopicAnalysis extends PlanPreview {
  analysisId: string;
  inputType: 'TOPIC';
  suggestedMode: TopicMode;
  totalMinutes: number;
  subtopics: Subtopic[];
}

export interface CheckTargetDateRequest {
  analysisId: string;
  targetDate: string;
}

export interface TargetDateCheck {
  /** Present only when the plan would end after the target date. */
  fasterPlan?: PlanPreview;
}

export interface CreateTopicRequest {
  analysisId: string;
  mode: TopicMode;
  targetDate?: string;
  minutesPerDay?: number;
}

export interface CreatedTopic {
  topicId: string;
}
