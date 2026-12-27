import { FULL_PERCENT, GRADE, GRADE_MIN_PERCENT, type Grade } from '../../common/constants/grading';

// Inside a word a mark can change the meaning ("3.5", "10:30", "!="), so it is ignored only at the
// end of one. Other symbols always count ("C#", "-5").
const SENTENCE_PUNCTUATION = /['"()]|[.,;:!?]+(?=\s|$)/g;

export function gradeMcq(selectedOptionId: string, correctOptionId: string): Grade {
  return selectedOptionId === correctOptionId ? GRADE.CORRECT : GRADE.WRONG;
}

export function calculateMatchPercent(matchedPoints: number, totalPoints: number): number {
  if (totalPoints <= 0 || matchedPoints < 0 || matchedPoints > totalPoints) {
    throw new RangeError(`Cannot grade ${matchedPoints} of ${totalPoints} answer points`);
  }
  return Math.round((matchedPoints / totalPoints) * FULL_PERCENT);
}

export function gradeFromMatchPercent(matchPercent: number): Grade {
  if (matchPercent >= GRADE_MIN_PERCENT.CORRECT) {
    return GRADE.CORRECT;
  }
  if (matchPercent >= GRADE_MIN_PERCENT.PARTIAL) {
    return GRADE.PARTIAL;
  }
  return GRADE.WRONG;
}

export function isExactAnswer(answer: string, modelAnswer: string): boolean {
  return normalizeAnswer(answer) === normalizeAnswer(modelAnswer);
}

function normalizeAnswer(text: string): string {
  return text.toLowerCase().replace(SENTENCE_PUNCTUATION, '').replace(/\s+/g, ' ').trim();
}
