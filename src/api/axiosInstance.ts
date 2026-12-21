import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import { STORAGE_KEYS } from '@/constants';
import { storage } from '@/utils/storage';
import { normalizeError } from './apiError';

/** Centralised Axios instance used by every HTTP service. */
const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
});

/** Reads the JWT persisted by the auth slice. */
export const getStoredToken = (): string | null =>
  storage.get<{ token: string | null }>(STORAGE_KEYS.auth, { token: null }).token;

// Called when the server answers 401 — wired to the Redux store in main.tsx
// (injected to avoid a circular import between the store and the API layer).
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

// ---------- Request interceptor: attach auth token ----------
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredToken();
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
    return config;
  },
  (error) => Promise.reject(normalizeError(error)),
);

// ---------- Response interceptor: normalise errors ----------
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const normalized = normalizeError(error);
    if (normalized.status === 401 && onUnauthorized) onUnauthorized();
    if (import.meta.env.DEV) console.error('[API]', error.config?.method?.toUpperCase(), error.config?.url, normalized);
    return Promise.reject(normalized);
  },
);

export default api;
