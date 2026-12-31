import type { QUESTION_TYPE } from '@/constants/questions';
import type { Grade, QuestionOption, QuestionType } from '@/features/sessions/types';

export interface StarRequest {
  questionId: string;
  isStarred: boolean;
}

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
  nextReviewDate: string;
  isDue: boolean;
}

export interface McqContent {
  type: typeof QUESTION_TYPE.MCQ;
  text: string;
  explanation: string;
  options: QuestionOption[];
  correctOptionId: string;
}

export interface ShortAnswerContent {
  type: typeof QUESTION_TYPE.SHORT_ANSWER;
  text: string;
  explanation: string;
  modelAnswer: string;
  answerPoints: string[];
}

/** The whole question goes to the server, also the parts the learner did not change. */
export interface EditQuestionRequest {
  questionId: string;
  content: McqContent | ShortAnswerContent;
}
