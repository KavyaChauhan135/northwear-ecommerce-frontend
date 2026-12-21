import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import type { ApiResponse, Category, CategoryInput } from '@/types';
import { categoryMock } from './mock/categoryMock';

const categoryHttp = {
  getAll: async () => (await api.get<ApiResponse<Category[]>>(ENDPOINTS.categories.root)).data,
  create: async (input: CategoryInput) =>
    (await api.post<ApiResponse<Category>>(ENDPOINTS.categories.root, input)).data,
  update: async (id: string, input: Partial<CategoryInput>) =>
    (await api.put<ApiResponse<Category>>(ENDPOINTS.categories.byId(id), input)).data,
  remove: async (id: string) =>
    (await api.delete<ApiResponse<{ _id: string }>>(ENDPOINTS.categories.byId(id))).data,
};

export const categoryService: typeof categoryHttp = env.useMockApi ? categoryMock : categoryHttp;
