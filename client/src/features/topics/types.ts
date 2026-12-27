import type { PLAN_DAY_STATUS, TOPIC_MODE } from '@/constants/topics';

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];
export type PlanDayStatus = (typeof PLAN_DAY_STATUS)[keyof typeof PLAN_DAY_STATUS];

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

export interface TopicSummary {
  topicId: string;
  title: string;
  mode: TopicMode;
  targetDate?: string;
  completedDays: number;
  totalDays: number;
}

export interface TopicDay extends SizedDay {
  status: PlanDayStatus;
}

export interface TopicDetail extends TopicSummary {
  days: TopicDay[];
}
