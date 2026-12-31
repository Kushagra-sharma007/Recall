import { GRADE } from '../../common/constants/grading';
import { buildMcq } from '../../testing/build-question';
import { McqQuestion } from '../questions/mcq-question';
import type { SavedQuestion } from '../questions/question.repository';
import type { McqContent } from '../questions/question.types';
import { McqEvaluator } from './mcq-evaluator';

const SAVED_MCQ = { ...buildMcq(), id: 'question-1', createdAt: new Date() };
const question = new McqQuestion(SAVED_MCQ as SavedQuestion & McqContent);

describe('McqEvaluator', () => {
  it.each([
    ['the correct option', 'B', { grade: GRADE.CORRECT, matchPercent: 100 }],
    ['another option', 'A', { grade: GRADE.WRONG, matchPercent: 0 }],
    ['"I don\'t know"', undefined, { grade: GRADE.WRONG, matchPercent: 0 }],
  ])('grades %s', async (_case, answer, result) => {
    const [evaluatedAnswer] = await new McqEvaluator().evaluate([{ question, answer }]);

    expect(evaluatedAnswer).toMatchObject({ answer, ...result, missingPoints: [] });
  });
});
