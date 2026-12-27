import type { ITransactionRunner } from '../database/transaction-runner';

/** Runs one transaction at a time, because MongoDB does not let two change the same record at once. */
export class FakeTransactionRunner implements ITransactionRunner {
  private lastRun: Promise<unknown> = Promise.resolve();

  run<TResult>(work: () => Promise<TResult>): Promise<TResult> {
    const result = this.lastRun.then(work, work);
    this.lastRun = result;
    return result;
  }
}
