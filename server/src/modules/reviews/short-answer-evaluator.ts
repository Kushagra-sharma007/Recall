import {
  calculateMatchPercent,
  gradeFromMatchPercent,
  isExactAnswer,
} from '../../core/grading/grading-rules';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ShortAnswerQuestion } from '../questions/short-answer-question';
import type { EvaluatedAnswer, GivenAnswer, IAnswerEvaluator } from './answer-evaluator';
import { matchAnswerPoints, type PointMatch, type WrittenAnswer } from './match-answer-points';

type ShortAnswer = GivenAnswer<ShortAnswerQuestion>;

export class ShortAnswerEvaluator implements IAnswerEvaluator<ShortAnswerQuestion> {
  constructor(private readonly llm: ILLMProvider) {}

  async evaluate(answers: readonly ShortAnswer[]): Promise<EvaluatedAnswer[]> {
    const pointMatches = await matchAnswerPoints(this.llm, answers.flatMap(getAnswerForAi));
    return answers.map((shortAnswer) => {
      const pointMatch = pointMatches.get(shortAnswer.question.id) ?? matchWithoutAi(shortAnswer);
      return gradeAnswer(shortAnswer, pointMatch);
    });
  }
}

/** Empty for "I don't know" and for the exact model answer, because their grade is clear. */
function getAnswerForAi({ question, answer }: ShortAnswer): WrittenAnswer[] {
  if (answer === undefined || isExactAnswer(answer, question.modelAnswer)) {
    return [];
  }
  const { id: questionId, text: questionText, answerPoints } = question;
  return [{ questionId, questionText, answerPoints, answer }];
}

function matchWithoutAi({ question, answer }: ShortAnswer): PointMatch {
  return { matchedPoints: answer === undefined ? [] : question.answerPoints, isApproximate: false };
}

function gradeAnswer(
  { question, answer }: ShortAnswer,
  { matchedPoints, isApproximate }: PointMatch,
): EvaluatedAnswer {
  const matchPercent = calculateMatchPercent(matchedPoints.length, question.answerPoints.length);
  return {
    question,
    answer,
    matchPercent,
    grade: gradeFromMatchPercent(matchPercent),
    missingPoints: question.answerPoints.filter((point) => !matchedPoints.includes(point)),
    isApproximate,
  };
}
