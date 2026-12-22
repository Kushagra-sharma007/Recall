import type { z } from 'zod';

import { ExternalServiceError } from '../common/errors/http-errors';

interface JsonRequest<TSchema extends z.ZodType> {
  provider: string;
  url: string;
  init: RequestInit;
  schema: TSchema;
}

/** Calls an external API and returns its checked answer; every failure is an ExternalServiceError. */
export async function requestJson<TSchema extends z.ZodType>(
  request: JsonRequest<TSchema>,
): Promise<z.infer<TSchema>> {
  const response = await sendRequest(request);
  if (!response.ok) {
    throw new ExternalServiceError(request.provider, `status ${String(response.status)}`);
  }
  const parsed = request.schema.safeParse(await readJson(response));
  if (!parsed.success) {
    throw new ExternalServiceError(request.provider, 'unexpected response shape');
  }
  return parsed.data;
}

async function sendRequest({ provider, url, init }: JsonRequest<z.ZodType>): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    throw new ExternalServiceError(
      provider,
      error instanceof Error ? error.message : 'network error',
    );
  }
}

// A body that is not JSON becomes undefined, so it fails the schema check above.
async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}
