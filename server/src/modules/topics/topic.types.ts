import type { InputType, TopicMode } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { SizedDay, Subtopic } from '../../core/planning/plan-sizer';

export interface AnalyzeTopicRequest {
  input: string;
}

export interface TopicAnalysis {
  inputType: InputType;
  suggestedMode: TopicMode;
  totalMinutes: number;
  minutesPerDay: number;
  suggestedDays: number;
  endDate: CalendarDate;
  subtopics: readonly Subtopic[];
  days: readonly SizedDay[];
}
