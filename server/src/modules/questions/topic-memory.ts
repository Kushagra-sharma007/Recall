import type { CalendarDate } from '../../common/utils/calendar-date';
import type { MemoryCalculator } from '../../core/memory/memory-calculator';
import type { SavedQuestion } from './question.repository';
import { toStudiedQuestion } from './to-studied-question';

export interface LearnerDay {
  readonly today: CalendarDate;
  readonly timeZone: string;
}

/** How much of a topic the learner still remembers, from all its questions. */
export function getTopicMemoryPercent(
  memoryCalculator: MemoryCalculator,
  topicQuestions: readonly SavedQuestion[],
  { today, timeZone }: LearnerDay,
): number {
  const studiedQuestions = topicQuestions.map((question) => toStudiedQuestion(question, timeZone));
  return memoryCalculator.calculateTopicPercent(studiedQuestions, today);
}
