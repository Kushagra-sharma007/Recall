import mongoose from 'mongoose';

export async function connectToDatabase(uri: string): Promise<void> {
  // Every query inside a transaction joins it by itself, so repositories need no session argument.
  mongoose.set('transactionAsyncLocalStorage', true);
  await mongoose.connect(uri);
  console.info('Connected to MongoDB');
}
