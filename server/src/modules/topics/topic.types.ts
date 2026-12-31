import type { InputType, PlanDayStatus, TopicMode } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { SizedDay, Subtopic } from '../../core/planning/plan-sizer';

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
  endDate: CalendarDate;
  days: readonly SizedDay[];
}

export interface TopicAnalysis extends PlanPreview {
  /** Sent back to create the topic, so the client never sends the plan itself. */
  analysisId: string;
  /** The topic itself, or the title of the linked page or video. */
  title: string;
  inputType: InputType;
  suggestedMode: TopicMode;
  totalMinutes: number;
  subtopics: readonly Subtopic[];
}

export interface CheckTargetDateRequest {
  analysisId: string;
  targetDate: CalendarDate;
}

export interface TargetDateCheck {
  /** Present only when the plan would end after the target date. */
  fasterPlan?: PlanPreview;
}

export interface CreateTopicRequest {
  analysisId: string;
  mode: TopicMode;
  targetDate?: CalendarDate;
  /** The learner's daily study time is used when it is left out. */
  minutesPerDay?: number;
}

/** Only the fields that are sent change. */
export interface UpdateTopicRequest {
  /** `null` removes the target date. */
  targetDate?: CalendarDate | null;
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
  targetDate?: CalendarDate;
  completedDays: number;
  totalDays: number;
}

/** How many key points of a day the learner remembered. */
export interface DayRecall {
  readonly covered: number;
  readonly total: number;
}

export interface TopicDay extends SizedDay {
  readonly status: PlanDayStatus;
  readonly unlockDate?: CalendarDate;
  readonly revisionDate?: CalendarDate;
  /** True when the learner may study this locked day before its date. */
  readonly canOpenEarly: boolean;
  /** Missing until the learner has written what they remember. */
  readonly recall?: DayRecall;
}

export interface TopicDetail extends TopicSummary {
  /** Present only when the rest of the plan would end after the target date. */
  minutesPerDayNeeded?: number;
  /** The date the next day opens. Present only when that is after the target date. */
  lateOpenDate?: CalendarDate;
  canBecomePlan: boolean;
  /** The page or video of a topic that started from a link. */
  sourceUrl?: string;
  days: readonly TopicDay[];
}
