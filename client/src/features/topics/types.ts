import type { PLAN_DAY_STATUS, TOPIC_MODE } from '@/constants/topics';

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];
export type InputType = 'TOPIC' | 'ARTICLE_LINK' | 'YOUTUBE_LINK';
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

export interface ExistingTopic {
  topicId: string;
  title: string;
}

export interface ExistingTopicCheck {
  /** Present only when the learner already has this topic. */
  existingTopic?: ExistingTopic;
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
  /** The topic itself, or the title of the linked page or video. */
  title: string;
  inputType: InputType;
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

/** Only the fields that are sent change. */
export interface UpdateTopicRequest {
  /** `null` removes the target date. */
  targetDate?: string | null;
  /** Packs the days that were not opened yet again. */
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

/** How many key points of a day the learner remembered. */
export interface DayRecall {
  covered: number;
  total: number;
}

export interface TopicDay extends SizedDay {
  status: PlanDayStatus;
  /** Set when the day before it is completed. */
  unlockDate?: string;
  /** Set when a low score added a revision day after this day. */
  revisionDate?: string;
  /** True when the learner may study this locked day before its date. */
  canOpenEarly: boolean;
  /** Missing until the learner has written what they remember. */
  recall?: DayRecall;
}

export interface TopicDetail extends TopicSummary {
  /** Present only when the rest of the plan would end after the target date. */
  minutesPerDayNeeded?: number;
  /** The date the next day opens. Present only when that is after the target date. */
  lateOpenDate?: string;
  /** True for a single lesson with more than one part. */
  canBecomePlan: boolean;
  /** The page or video of a topic that started from a link. */
  sourceUrl?: string;
  days: TopicDay[];
}
