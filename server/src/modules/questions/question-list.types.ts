import type { Grade } from '../../common/constants/grading';
import type { QuestionType } from '../../common/constants/questions';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { QuestionOption } from './question.types';

/** A question with its solution, for the learner who manages it outside a review. */
export interface QuestionDetail {
  questionId: string;
  type: QuestionType;
  text: string;
  explanation: string;
  /** Only an MCQ has options. */
  options?: QuestionOption[];
  correctOptionId?: string;
  /** Only a short answer has a model answer. */
  modelAnswer?: string;
  answerPoints?: string[];
  topicId: string;
  topicTitle: string;
  topicMemoryPercent: number;
  isStarred: boolean;
  /** Missing until the first review. */
  lastGrade?: Grade;
  nextReviewDate: CalendarDate;
  isDue: boolean;
}
