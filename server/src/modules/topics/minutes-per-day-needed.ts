import { PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { PlanSizer } from '../../core/planning/plan-sizer';
import type { PlanDay } from './plan-day.repository';
import type { Topic } from './topic.repository';

interface PlanProgress {
  readonly topic: Pick<Topic, 'mode' | 'minutesPerDay' | 'targetDate'>;
  readonly days: readonly Pick<PlanDay, 'status' | 'subtopics' | 'unlockDate'>[];
  readonly today: CalendarDate;
}

/** The minutes per day that finish the plan on time. Missing when it is not behind schedule. */
export function getMinutesPerDayNeeded(
  planSizer: PlanSizer,
  { topic, days, today }: PlanProgress,
): number | undefined {
  const daysLeft = days.filter((day) => day.status !== PLAN_DAY_STATUS.COMPLETED);
  const [nextDay] = daysLeft;
  if (topic.mode === TOPIC_MODE.SINGLE_LESSON || nextDay === undefined) {
    return undefined;
  }
  const { minutesPerDayNeeded } = planSizer.size({
    subtopics: daysLeft.flatMap((day) => day.subtopics),
    minutesPerDay: topic.minutesPerDay,
    startDate: getStudyDate(nextDay.unlockDate, today),
    targetDate: topic.targetDate ?? undefined,
  });
  return minutesPerDayNeeded;
}

/** The learner can study the next day today, or when it opens. */
function getStudyDate(unlockDate: CalendarDate | undefined, today: CalendarDate): CalendarDate {
  return unlockDate !== undefined && unlockDate > today ? unlockDate : today;
}
