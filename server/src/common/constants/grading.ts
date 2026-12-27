export const GRADE = {
  CORRECT: 'CORRECT',
  PARTIAL: 'PARTIAL',
  WRONG: 'WRONG',
} as const;

export type Grade = (typeof GRADE)[keyof typeof GRADE];

export const GRADE_MIN_PERCENT = { CORRECT: 80, PARTIAL: 40 } as const;

export const DONT_KNOW_GRADE = GRADE.WRONG;

export const FULL_PERCENT = 100;
