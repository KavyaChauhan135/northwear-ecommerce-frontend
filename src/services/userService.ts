import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, PaginatedResponse, User, UserQuery, UserUpdate } from '@/types';

export const userService = {
  // ---------- admin ----------
  getAll: async (query: UserQuery = {}) => (await api.get<PaginatedResponse<User>>(ENDPOINTS.users.root, { params: query })).data,
  update: async (id: string, changes: UserUpdate) => (await api.patch<ApiResponse<User>>(ENDPOINTS.users.byId(id), changes)).data,
  remove: async (id: string) => (await api.delete<ApiResponse<{ _id: string }>>(ENDPOINTS.users.byId(id))).data,
};
