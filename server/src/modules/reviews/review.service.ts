import { NotFoundError } from '../../common/errors/http-errors';
import type { ITransactionRunner } from '../../database/transaction-runner';
import { McqQuestion } from '../questions/mcq-question';
import type { Question } from '../questions/question';
import { ShortAnswerQuestion } from '../questions/short-answer-question';
import { toQuestion } from '../questions/to-question';
import type { GivenAnswer, IAnswerEvaluator } from './answer-evaluator';
import type {
  AnswerMcqRequest,
  ReviewResult,
  SubmitAnswersRequest,
  SubmitAnswersResult,
} from './review.types';
import { saveReviews, type SaveReviewsDependencies } from './save-reviews';

export interface IReviewService {
  answerMcq(userId: string, request: AnswerMcqRequest): Promise<ReviewResult>;
  /** Checks all short answers of a session together. Questions that were deleted are left out. */
  submitAnswers(userId: string, request: SubmitAnswersRequest): Promise<SubmitAnswersResult>;
}

export interface ReviewServiceDependencies extends SaveReviewsDependencies {
  readonly mcqEvaluator: IAnswerEvaluator<McqQuestion>;
  readonly shortAnswerEvaluator: IAnswerEvaluator<ShortAnswerQuestion>;
  readonly transactionRunner: ITransactionRunner;
}

export class ReviewService implements IReviewService {
  constructor(private readonly dependencies: ReviewServiceDependencies) {}

  async answerMcq(
    userId: string,
    { questionId, optionId, dontKnow }: AnswerMcqRequest,
  ): Promise<ReviewResult> {
    const questions = await this.getQuestions(userId, [questionId]);
    const answers = questions
      .filter((question) => question instanceof McqQuestion)
      .map((question) => ({ question, answer: dontKnow ? undefined : optionId }));
    const [result] = await this.review(userId, answers, this.dependencies.mcqEvaluator);
    if (result === undefined) {
      throw new NotFoundError('MCQ', questionId);
    }
    return result;
  }

  async submitAnswers(
    userId: string,
    { answers }: SubmitAnswersRequest,
  ): Promise<SubmitAnswersResult> {
    const questionIds = answers.map((answer) => answer.questionId);
    const questions = (await this.getQuestions(userId, questionIds)).filter(
      (question) => question instanceof ShortAnswerQuestion,
    );
    const givenAnswers = answers.flatMap(({ questionId, text, dontKnow }) =>
      questions
        .filter((question) => question.id === questionId)
        .map((question) => ({ question, answer: dontKnow ? undefined : text })),
    );
    const { shortAnswerEvaluator } = this.dependencies;
    return { results: await this.review(userId, givenAnswers, shortAnswerEvaluator) };
  }

  private async getQuestions(userId: string, questionIds: string[]): Promise<Question[]> {
    const { questionRepository } = this.dependencies;
    return (await questionRepository.getManyForUser(questionIds, userId)).map(toQuestion);
  }

  private async review<TQuestion extends Question>(
    userId: string,
    answers: readonly GivenAnswer<TQuestion>[],
    evaluator: IAnswerEvaluator<TQuestion>,
  ): Promise<ReviewResult[]> {
    // Outside the transaction, because the AI can take many seconds.
    const evaluatedAnswers = await evaluator.evaluate(answers);
    return this.dependencies.transactionRunner.run(() =>
      saveReviews(this.dependencies, userId, evaluatedAnswers),
    );
  }
}
