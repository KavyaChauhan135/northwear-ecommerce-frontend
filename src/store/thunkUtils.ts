import { normalizeError } from '@/api/apiError';

/** Shared config so every thunk rejects with a plain error message string. */
export type ThunkConfig = { rejectValue: string };

export const toErrorMessage = (error: unknown): string => normalizeError(error).message;
