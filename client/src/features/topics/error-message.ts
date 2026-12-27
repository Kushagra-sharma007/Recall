import { NOT_FOUND_CODE } from '@/constants/topics';
import type { ApiError } from '@/lib/api-error';

export function getTopicErrorMessage(error: ApiError): string {
  return error.code === NOT_FOUND_CODE
    ? 'This suggestion has expired. Go back and analyze the topic again.'
    : error.message;
}
