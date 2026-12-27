import { DONT_KNOW_GRADE, FULL_PERCENT, GRADE } from '../../common/constants/grading';
import { gradeMcq } from '../../core/grading/grading-rules';
import type { McqQuestion } from '../questions/mcq-question';
import type { EvaluatedAnswer, GivenAnswer, IAnswerEvaluator } from './answer-evaluator';

export class McqEvaluator implements IAnswerEvaluator<McqQuestion> {
  evaluate(answers: readonly GivenAnswer<McqQuestion>[]): Promise<EvaluatedAnswer[]> {
    return Promise.resolve(answers.map((givenAnswer) => evaluateOption(givenAnswer)));
  }
}

function evaluateOption({ question, answer }: GivenAnswer<McqQuestion>): EvaluatedAnswer {
  const grade = answer === undefined ? DONT_KNOW_GRADE : gradeMcq(answer, question.correctOptionId);
  return {
    question,
    answer,
    grade,
    matchPercent: grade === GRADE.CORRECT ? FULL_PERCENT : 0,
    missingPoints: [],
    isApproximate: false,
  };
}
