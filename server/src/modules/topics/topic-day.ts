import type { CalendarDate } from '../../common/utils/calendar-date';
import { countCovered } from '../brain-dumps/brain-dump-result';
import type { BrainDump } from '../brain-dumps/brain-dump.repository';
import { getPlanDayStatus } from './plan-day-status';
import type { PlanDay } from './plan-day.repository';
import type { DayRecall, TopicDay } from './topic.types';

interface TopicDayContext {
  /** The brain dumps of the whole topic. */
  readonly brainDumps: readonly BrainDump[];
  readonly today: CalendarDate;
}

export function toTopicDay(day: PlanDay, { brainDumps, today }: TopicDayContext): TopicDay {
  const { dayNumber, estimatedMinutes, subtopics, unlockDate, revisionDate } = day;
  const brainDump = brainDumps.find(({ lessonId }) => lessonId === day.lessonId);
  return {
    dayNumber,
    status: getPlanDayStatus(day, today),
    minutes: estimatedMinutes,
    subtopics,
    unlockDate,
    revisionDate,
    recall: brainDump && toDayRecall(brainDump),
  };
}

function toDayRecall({ checklist }: BrainDump): DayRecall {
  return { covered: countCovered(checklist), total: checklist.length };
}
