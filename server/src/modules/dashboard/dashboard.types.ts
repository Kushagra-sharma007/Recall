import type { CalendarDate } from '../../common/utils/calendar-date';
import type { TopicSummary } from '../topics/topic.types';

export interface ActivityDay {
  date: CalendarDate;
  /** Reviews and lessons together. */
  count: number;
}

export interface DashboardTopic extends TopicSummary {
  /** Missing until the topic has questions. */
  memoryPercent?: number;
  dueCount: number;
  /** Present only when the rest of the plan would end after the target date. */
  minutesPerDayNeeded?: number;
  /** The date the next day opens. Present only when that is after the target date. */
  lateOpenDate?: CalendarDate;
}

export interface DashboardQuestion {
  questionId: string;
  text: string;
}

/** Everything on the Today page except the session, which has its own request. */
export interface Dashboard {
  name: string;
  /** The day it is for the learner. */
  today: CalendarDate;
  /** How many days in a row the learner has studied. */
  streak: number;
  /** Only the days with activity, the oldest first. */
  activity: ActivityDay[];
  topics: DashboardTopic[];
  starredCount: number;
  /** The first starred questions to review. */
  starredQuestions: DashboardQuestion[];
}
