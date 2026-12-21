import { normalizeError } from '@/api/apiError';
import type { RootState } from './index';

/** Shared thunk config: thunks reject with a plain error message string. */
export type ThunkConfig = { state: RootState; rejectValue: string };

export const toErrorMessage = (error: unknown): string => normalizeError(error).message;

export const isLoggedIn = (state: RootState) => Boolean(state.auth.token && state.auth.user);
