import axios from 'axios';
import type { ApiError } from '@/types';

/** Converts anything thrown (Axios error, mock error, JS error) into an ApiError. */
export const normalizeError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return {
        message: error.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : 'Network error. Please check your connection.',
      };
    }
    const data = error.response.data as Partial<ApiError> | undefined;
    return {
      message: data?.message ?? defaultMessage(error.response.status),
      status: error.response.status,
      errors: data?.errors,
    };
  }
  if (isApiError(error)) return error;
  if (error instanceof Error) return { message: error.message };
  return { message: 'Something went wrong.' };
};

export const isApiError = (value: unknown): value is ApiError =>
  typeof value === 'object' && value !== null && 'message' in value && typeof (value as ApiError).message === 'string';

const defaultMessage = (status: number): string => {
  switch (status) {
    case 400: return 'Invalid request.';
    case 401: return 'Your session has expired. Please log in again.';
    case 403: return 'You do not have permission to do that.';
    case 404: return 'The requested resource was not found.';
    case 422: return 'Please check the submitted data.';
    default: return status >= 500 ? 'Server error. Please try again later.' : 'Request failed.';
  }
};
