import { QUESTION_TYPE } from '../../common/constants/questions';
import { McqQuestion } from './mcq-question';
import type { Question } from './question';
import type { SavedQuestion } from './question.repository';
import type { McqContent, ShortAnswerContent } from './question.types';
import { ShortAnswerQuestion } from './short-answer-question';

/** The fields of the type are always there, because a question is saved with its whole content. */
export function toQuestion(saved: SavedQuestion): Question {
  return saved.type === QUESTION_TYPE.MCQ
    ? new McqQuestion(saved as SavedQuestion & McqContent)
    : new ShortAnswerQuestion(saved as SavedQuestion & ShortAnswerContent);
}
