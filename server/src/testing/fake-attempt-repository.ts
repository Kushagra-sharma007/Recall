import type { RevisitOption } from '../common/constants/scheduling';
import { NotFoundError } from '../common/errors/http-errors';
import type { AttemptRecord } from '../modules/reviews/attempt.model';
import type { Attempt, IAttemptRepository } from '../modules/reviews/attempt.repository';

export class FakeAttemptRepository implements IAttemptRepository {
  attempts: Attempt[] = [];

  create(data: AttemptRecord): Promise<Attempt> {
    const attempt = { ...data, id: `attempt-${String(this.attempts.length + 1)}` };
    this.attempts.push(attempt);
    return Promise.resolve(attempt);
  }

  getLast(questionId: string, userId: string): Promise<Attempt> {
    const attempt = this.attempts
      .filter((candidate) => candidate.questionId === questionId && candidate.userId === userId)
      .at(-1);
    return attempt === undefined
      ? Promise.reject(new NotFoundError('Attempt', questionId, 'questionId'))
      : Promise.resolve(attempt);
  }

  saveChosenOption(id: string, chosenOption: RevisitOption): Promise<void> {
    this.attempts = this.attempts.map((attempt) =>
      attempt.id === id ? { ...attempt, chosenOption } : attempt,
    );
    return Promise.resolve();
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.attempts = this.attempts.filter((attempt) => attempt.topicId !== topicId);
    return Promise.resolve();
  }
}
