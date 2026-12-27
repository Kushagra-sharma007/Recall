import type { SavedQuestion } from '../questions/question.repository';
import type { BrainDumpRecord } from './brain-dump.model';
import type { BrainDumpResult, CheckedKeyPoint, ChecklistItem } from './brain-dump.types';

/** The brain dump of a lesson, with the review dates of the questions about its key points. */
export function toBrainDumpResult(
  brainDump: BrainDumpRecord,
  questions: readonly SavedQuestion[],
): BrainDumpResult {
  const { text, checklist, scorePercent, isApproximate } = brainDump;
  return {
    text,
    covered: countCovered(checklist),
    total: checklist.length,
    scorePercent,
    isApproximate,
    checklist: checklist.map((item, index) => addReviewDate(item, index, questions)),
    questionsCreated: questions.length,
  };
}

function addReviewDate(
  item: ChecklistItem,
  keyPointIndex: number,
  questions: readonly SavedQuestion[],
): CheckedKeyPoint {
  const question = questions.find((candidate) => candidate.keyPointIndex === keyPointIndex);
  return { ...item, reviewDate: question?.nextReviewDate };
}

export function countCovered(checklist: readonly ChecklistItem[]): number {
  return checklist.filter((item) => item.covered).length;
}
