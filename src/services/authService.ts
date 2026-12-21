import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import type { ApiResponse, AuthResponse, LoginCredentials, RegisterPayload, User } from '@/types';
import { authMock } from './mock/authMock';

const authHttp = {
  login: async (credentials: LoginCredentials) =>
    (await api.post<ApiResponse<AuthResponse>>(ENDPOINTS.auth.login, credentials)).data,
  register: async (payload: RegisterPayload) =>
    (await api.post<ApiResponse<AuthResponse>>(ENDPOINTS.auth.register, payload)).data,
  me: async () => (await api.get<ApiResponse<User>>(ENDPOINTS.auth.me)).data,
  logout: async () => (await api.post<ApiResponse<null>>(ENDPOINTS.auth.logout)).data,
};

export const authService: typeof authHttp = env.useMockApi ? authMock : authHttp;
