import axios, { type InternalAxiosRequestConfig } from 'axios';

import { ApiError, type ApiErrorBody, CLIENT_ERROR_CODE } from './api-error';
import { getToken } from './token-storage';

const NETWORK_ERROR_MESSAGE = 'Could not reach the server. Check your connection and try again.';
const UNEXPECTED_RESPONSE_MESSAGE = 'The server sent an unexpected response.';
const NO_RESPONSE_STATUS = 0;

export const apiClient = axios.create({ baseURL: getApiUrl() });

apiClient.interceptors.request.use(addAuthorizationHeader);
apiClient.interceptors.response.use(undefined, rejectWithApiError);

function getApiUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl === undefined) {
    throw new Error('VITE_API_URL is not set. Copy client/.env.example to client/.env.');
  }
  return apiUrl;
}

function addAuthorizationHeader(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const token = getToken();
  if (token !== undefined) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}

function rejectWithApiError(error: unknown): Promise<never> {
  return Promise.reject(toApiError(error));
}

function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<unknown>(error) || error.response === undefined) {
    return new ApiError({
      status: NO_RESPONSE_STATUS,
      code: CLIENT_ERROR_CODE.NETWORK_ERROR,
      message: NETWORK_ERROR_MESSAGE,
    });
  }
  const { status, data } = error.response;
  if (!isApiErrorBody(data)) {
    return new ApiError({
      status,
      code: CLIENT_ERROR_CODE.UNEXPECTED_RESPONSE,
      message: UNEXPECTED_RESPONSE_MESSAGE,
    });
  }
  const [firstDetail] = data.error.details ?? [];
  // "Request body is not valid" does not help the learner, but the first detail says what to fix.
  const message = firstDetail?.message ?? data.error.message;
  return new ApiError({ status, ...data.error, message });
}

function isApiErrorBody(data: unknown): data is ApiErrorBody {
  return typeof data === 'object' && data !== null && 'error' in data;
}
