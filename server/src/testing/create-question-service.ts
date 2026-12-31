import { QuestionService } from '../modules/questions/question.service';
import { createReviewScheduler } from './create-review-scheduler';
import { FakeAttemptRepository } from './fake-attempt-repository';
import { FakeQuestionRepository } from './fake-question-repository';
import { FakeTopicRepository } from './fake-topic-repository';
import { FakeTransactionRunner } from './fake-transaction-runner';
import { FakeUserRepository } from './fake-user-repository';

interface QuestionServiceWithFakes {
  readonly questionService: QuestionService;
  readonly userRepository: FakeUserRepository;
  readonly topicRepository: FakeTopicRepository;
  readonly questionRepository: FakeQuestionRepository;
  readonly attemptRepository: FakeAttemptRepository;
}

/** A question service that keeps everything in memory. */
export function createQuestionServiceWithFakes(): QuestionServiceWithFakes {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    questionRepository: new FakeQuestionRepository(),
    attemptRepository: new FakeAttemptRepository(),
  };
  const questionService = new QuestionService({
    ...repositories,
    reviewScheduler: createReviewScheduler(),
    transactionRunner: new FakeTransactionRunner(),
  });
  return { ...repositories, questionService };
}
