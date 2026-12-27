import { TOPIC_MODE, type TopicMode } from '../../common/constants/topics';
import { addDays, getDaysBetween, type CalendarDate } from '../../common/utils/calendar-date';

export interface Subtopic {
  readonly title: string;
  readonly minutes: number;
}

export interface PlanRequest {
  readonly subtopics: readonly Subtopic[];
  readonly minutesPerDay: number;
  /** The date of day 1. */
  readonly startDate: CalendarDate;
  readonly targetDate?: CalendarDate;
}

export interface SizedDay {
  readonly dayNumber: number;
  readonly minutes: number;
  readonly subtopics: readonly Subtopic[];
}

export interface SizedPlan {
  readonly mode: TopicMode;
  readonly totalMinutes: number;
  readonly days: readonly SizedDay[];
  readonly endDate: CalendarDate;
  /** Present only when the plan would end after the target date. */
  readonly minutesPerDayNeeded?: number;
}

export class PlanSizer {
  size(request: PlanRequest): SizedPlan {
    if (request.subtopics.length === 0) {
      throw new RangeError('A plan needs at least one subtopic');
    }
    const totalMinutes = addUpMinutes(request.subtopics);
    const days = packIntoDays(request.subtopics, request.minutesPerDay);
    const endDate = addDays(request.startDate, days.length - 1);
    return {
      mode: totalMinutes <= request.minutesPerDay ? TOPIC_MODE.SINGLE_LESSON : TOPIC_MODE.PLAN,
      totalMinutes,
      days,
      endDate,
      minutesPerDayNeeded: findMinutesPerDayNeeded(request, endDate),
    };
  }
}

function packIntoDays(subtopics: readonly Subtopic[], minutesPerDay: number): SizedDay[] {
  const days: Subtopic[][] = [];
  for (const subtopic of subtopics) {
    const currentDay = days.at(-1);
    if (currentDay && addUpMinutes(currentDay) + subtopic.minutes <= minutesPerDay) {
      currentDay.push(subtopic);
    } else {
      days.push([subtopic]);
    }
  }
  return days.map((daySubtopics, index) => ({
    dayNumber: index + 1,
    minutes: addUpMinutes(daySubtopics),
    subtopics: daySubtopics,
  }));
}

function findMinutesPerDayNeeded(
  { subtopics, startDate, targetDate }: PlanRequest,
  endDate: CalendarDate,
): number | undefined {
  if (targetDate === undefined || targetDate < startDate || endDate <= targetDate) {
    return undefined;
  }
  const daysLeft = getDaysBetween(startDate, targetDate) + 1;
  let minutesPerDay = Math.ceil(addUpMinutes(subtopics) / daysLeft);
  while (packIntoDays(subtopics, minutesPerDay).length > daysLeft) {
    minutesPerDay += 1;
  }
  return minutesPerDay;
}

function addUpMinutes(subtopics: readonly Subtopic[]): number {
  return subtopics.reduce((total, subtopic) => total + subtopic.minutes, 0);
}
