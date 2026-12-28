import { PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';
import type { PlanSizer } from '../../core/planning/plan-sizer';
import type { PlanDay } from './plan-day.repository';
import type { Topic } from './topic.repository';

interface PlanProgress {
  readonly topic: Pick<Topic, 'mode' | 'minutesPerDay' | 'targetDate'>;
  readonly days: readonly Pick<PlanDay, 'status' | 'subtopics' | 'unlockDate' | 'lessonId'>[];
  readonly today: CalendarDate;
}

/** The minutes per day that finish the plan on time. Missing when it is not behind schedule. */
export function getMinutesPerDayNeeded(
  planSizer: PlanSizer,
  { topic, days, today }: PlanProgress,
): number | undefined {
  const waitingDays = getWaitingDays(days);
  if (topic.mode === TOPIC_MODE.SINGLE_LESSON || waitingDays.length === 0) {
    return undefined;
  }
  const { minutesPerDayNeeded } = planSizer.size({
    subtopics: waitingDays.flatMap((day) => day.subtopics),
    minutesPerDay: topic.minutesPerDay,
    startDate: getStartDate(days, today),
    targetDate: topic.targetDate ?? undefined,
  });
  return minutesPerDayNeeded;
}

/** The days that can still be planned again, because their lesson was not opened yet. */
export function getWaitingDays<TDay extends Pick<PlanDay, 'status' | 'lessonId'>>(
  days: readonly TDay[],
): TDay[] {
  return days.filter(
    ({ status, lessonId }) => status !== PLAN_DAY_STATUS.COMPLETED && lessonId === undefined,
  );
}

/** The next day is studied today, or when it opens. A lesson that is already open comes first. */
function getStartDate(days: PlanProgress['days'], today: CalendarDate): CalendarDate {
  const nextDay = days.find((day) => day.status !== PLAN_DAY_STATUS.COMPLETED);
  const unlockDate = nextDay?.unlockDate ?? today;
  const studyDate = unlockDate > today ? unlockDate : today;
  return nextDay?.lessonId === undefined ? studyDate : addDays(studyDate, 1);
}
