import type { Grade } from '../../common/constants/grading';
import type { Question } from '../questions/question';

export interface GivenAnswer<TQuestion extends Question = Question> {
  readonly question: TQuestion;
  /** The chosen option or the written text. Missing when the learner does not know. */
  readonly answer?: string;
}

export interface EvaluatedAnswer extends GivenAnswer {
  readonly grade: Grade;
  readonly matchPercent: number;
  readonly missingPoints: readonly string[];
  /** True when the AI could not check the answer and only the words were compared. */
  readonly isApproximate: boolean;
}

export interface IAnswerEvaluator<TQuestion extends Question> {
  /** Grades every answer and keeps their order. */
  evaluate(answers: readonly GivenAnswer<TQuestion>[]): Promise<EvaluatedAnswer[]>;
}
