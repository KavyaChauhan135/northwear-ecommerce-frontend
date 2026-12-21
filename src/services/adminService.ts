import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import type { AdminStats, ApiResponse } from '@/types';

export const adminService = {
  getStats: async () => (await api.get<ApiResponse<AdminStats>>(ENDPOINTS.admin.stats)).data,
};
