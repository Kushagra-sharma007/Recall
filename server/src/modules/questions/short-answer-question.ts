import { Question, type Solution } from './question';
import type { SavedQuestion } from './question.repository';
import type { ShortAnswerContent } from './question.types';

export class ShortAnswerQuestion extends Question {
  readonly text: string;
  readonly modelAnswer: string;
  readonly answerPoints: readonly string[];

  constructor(saved: SavedQuestion & ShortAnswerContent) {
    super(saved);
    this.text = saved.text;
    this.modelAnswer = saved.modelAnswer;
    this.answerPoints = saved.answerPoints;
  }

  getSolution(): Solution {
    return { modelAnswer: this.modelAnswer };
  }
}
