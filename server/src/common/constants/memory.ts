import type { Grade } from './grading';

/** How strong a question is right after it was answered, from 0 (forgotten) to 1 (full). */
export const STARTING_STRENGTH: Record<Grade, number> = { CORRECT: 1, PARTIAL: 0.5, WRONG: 0 };
