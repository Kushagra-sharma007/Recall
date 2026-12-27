import type { AttemptRecord } from '../modules/reviews/attempt.model';
import type { Attempt, IAttemptRepository } from '../modules/reviews/attempt.repository';

export class FakeAttemptRepository implements IAttemptRepository {
  attempts: Attempt[] = [];

  create(data: AttemptRecord): Promise<Attempt> {
    const attempt = { ...data, id: `attempt-${String(this.attempts.length + 1)}` };
    this.attempts.push(attempt);
    return Promise.resolve(attempt);
  }

  deleteForTopic(topicId: string): Promise<void> {
    this.attempts = this.attempts.filter((attempt) => attempt.topicId !== topicId);
    return Promise.resolve();
  }
}
