import { Question, type Solution } from './question';
import type { SavedQuestion } from './question.repository';
import type { McqContent } from './question.types';

export class McqQuestion extends Question {
  readonly correctOptionId: string;

  constructor(saved: SavedQuestion & McqContent) {
    super(saved);
    this.correctOptionId = saved.correctOptionId;
  }

  getSolution(): Solution {
    return { correctOptionId: this.correctOptionId };
  }
}
