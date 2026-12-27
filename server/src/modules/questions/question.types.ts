import type { QUESTION_TYPE } from '../../common/constants/questions';

export interface QuestionOption {
  optionId: string;
  text: string;
}

interface QuestionText {
  text: string;
  explanation: string;
}

export interface McqContent extends QuestionText {
  type: typeof QUESTION_TYPE.MCQ;
  options: QuestionOption[];
  correctOptionId: string;
}

export interface ShortAnswerContent extends QuestionText {
  type: typeof QUESTION_TYPE.SHORT_ANSWER;
  modelAnswer: string;
  /** What a full answer has to mention. */
  answerPoints: string[];
}

export type QuestionContent = McqContent | ShortAnswerContent;
