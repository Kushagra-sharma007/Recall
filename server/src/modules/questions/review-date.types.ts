import type { REVISIT_OPTION, RevisitOption } from '../../common/constants/scheduling';
import type { CalendarDate } from '../../common/utils/calendar-date';

type CustomDate = typeof REVISIT_OPTION.CUSTOM_DATE;

/** Only a custom date comes with a date. */
export type ChangeReviewDateRequest =
  { option: CustomDate; date: CalendarDate } | { option: Exclude<RevisitOption, CustomDate> };

export interface ChangedReviewDate {
  questionId: string;
  nextReviewDate: CalendarDate;
}
