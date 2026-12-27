import { Error as MongooseError } from 'mongoose';

interface ValidatedDocument {
  validate(): Promise<void>;
}

/** Validates a document without a database and returns the names of the fields that are wrong. */
export async function getInvalidFields(document: ValidatedDocument): Promise<string[]> {
  try {
    await document.validate();
    return [];
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return Object.keys(error.errors);
    }
    throw error;
  }
}
