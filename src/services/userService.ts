import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import type { ApiResponse, User, UserRole } from '@/types';
import { userMock } from './mock/userMock';

export type UserUpdate = { role?: UserRole; isActive?: boolean };

const userHttp = {
  getAll: async () => (await api.get<ApiResponse<User[]>>(ENDPOINTS.users.root)).data,
  update: async (id: string, changes: UserUpdate) =>
    (await api.patch<ApiResponse<User>>(ENDPOINTS.users.byId(id), changes)).data,
  remove: async (id: string) =>
    (await api.delete<ApiResponse<{ _id: string }>>(ENDPOINTS.users.byId(id))).data,
};

export const userService: typeof userHttp = env.useMockApi ? userMock : userHttp;
