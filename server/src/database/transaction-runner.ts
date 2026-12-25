import mongoose from 'mongoose';

export interface ITransactionRunner {
  /** Runs the work so that either everything it changes in the database is kept or nothing is. */
  run<TResult>(work: () => Promise<TResult>): Promise<TResult>;
}

export class MongooseTransactionRunner implements ITransactionRunner {
  run<TResult>(work: () => Promise<TResult>): Promise<TResult> {
    return mongoose.connection.transaction(work);
  }
}
