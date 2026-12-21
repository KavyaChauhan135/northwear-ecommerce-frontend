import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import type { ApiResponse, AuthResponse } from '@/types';
import { normalizeError } from './apiError';
import { ENDPOINTS } from './endpoints';

/** Centralised Axios instance used by every service. */
const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: { 'Content-Type': 'application/json' },
  // Sends the httpOnly refresh-token cookie to /auth/* endpoints.
  withCredentials: true,
});

// ---------- hooks into the Redux store ----------
// Injected from main.tsx to avoid a circular import between the store and the API layer.
// The access token lives only in Redux (memory); the refresh token is an httpOnly cookie.
interface AuthHandlers {
  getAccessToken: () => string | null;
  onTokenRefreshed: (session: AuthResponse) => void;
  onSessionExpired: () => void;
}
let handlers: AuthHandlers | null = null;
export const setAuthHandlers = (next: AuthHandlers) => {
  handlers = next;
};
const getAccessToken = () => handlers?.getAccessToken() ?? null;

// ---------- request: attach the access token ----------
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

// ---------- response: refresh an expired access token once, then retry ----------
type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const NO_REFRESH_URLS: string[] = [ENDPOINTS.auth.login, ENDPOINTS.auth.register, ENDPOINTS.auth.refresh, ENDPOINTS.auth.logout];

// Concurrent 401s share one refresh request.
let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = async (): Promise<string> => {
  const { data } = await axios.post<ApiResponse<AuthResponse>>(`${env.apiBaseUrl}${ENDPOINTS.auth.refresh}`, null, {
    withCredentials: true,
    timeout: env.apiTimeout,
  });
  handlers?.onTokenRefreshed(data.data);
  return data.data.token;
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const canRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !NO_REFRESH_URLS.includes(original.url ?? '') &&
      Boolean(getAccessToken());

    if (canRefresh) {
      original._retried = true;
      try {
        refreshPromise ??= refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
        const token = await refreshPromise;
        original.headers.set('Authorization', `Bearer ${token}`);
        return api(original);
      } catch {
        handlers?.onSessionExpired();
        return Promise.reject(normalizeError(error));
      }
    }

    const normalized = normalizeError(error);
    // A 401 from /auth/refresh just means "no session" (a guest), so it is not logged.
    const isGuestSessionCheck = original?.url === ENDPOINTS.auth.refresh && normalized.status === 401;
    if (import.meta.env.DEV && !isGuestSessionCheck) {
      console.error('[API]', original?.method?.toUpperCase(), original?.url, normalized);
    }
    return Promise.reject(normalized);
  },
);

export default api;
