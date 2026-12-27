import type { Grade } from '../../common/constants/grading';
import type { CalendarDate } from '../../common/utils/calendar-date';

export interface AnswerMcqRequest {
  questionId: string;
  optionId?: string;
  dontKnow: boolean;
}

export interface SubmittedAnswer {
  questionId: string;
  text: string;
  dontKnow: boolean;
}

export interface SubmitAnswersRequest {
  answers: SubmittedAnswer[];
}

export interface ReviewResult {
  questionId: string;
  grade: Grade;
  matchPercent: number;
  missingPoints: readonly string[];
  /** True when the AI could not check the answer and only the words were compared. */
  isApproximate: boolean;
  explanation: string;
  /** Only for an MCQ. */
  correctOptionId?: string;
  /** Only for a short answer. */
  modelAnswer?: string;
  recommendedDate: CalendarDate;
}

export interface SubmitAnswersResult {
  results: ReviewResult[];
}
