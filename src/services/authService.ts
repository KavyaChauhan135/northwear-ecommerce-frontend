import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, AuthResponse, LoginCredentials, RegisterPayload } from '@/types';

export const authService = {
  login: async (credentials: LoginCredentials) =>
    (await api.post<ApiResponse<AuthResponse>>(ENDPOINTS.auth.login, credentials)).data,
  register: async (payload: RegisterPayload) =>
    (await api.post<ApiResponse<AuthResponse>>(ENDPOINTS.auth.register, payload)).data,
  /** Uses the httpOnly refresh-token cookie to get a new access token (and the user). */
  refresh: async () => (await api.post<ApiResponse<AuthResponse>>(ENDPOINTS.auth.refresh)).data,
  /** Clears the refresh-token cookie and revokes the session on the server. */
  logout: async () => (await api.post<ApiResponse<null>>(ENDPOINTS.auth.logout)).data,
};
