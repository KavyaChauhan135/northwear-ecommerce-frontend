import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import type { ApiResponse, Product, ProductInput, ProductQuery } from '@/types';
import { productMock } from './mock/productMock';

/** Real HTTP implementation — used when VITE_USE_MOCK_API=false. */
const productHttp = {
  getAll: async (query?: ProductQuery) =>
    (await api.get<ApiResponse<Product[]>>(ENDPOINTS.products.root, { params: query })).data,
  getById: async (id: string) =>
    (await api.get<ApiResponse<Product>>(ENDPOINTS.products.byId(id))).data,
  create: async (input: ProductInput) =>
    (await api.post<ApiResponse<Product>>(ENDPOINTS.products.root, input)).data,
  update: async (id: string, input: Partial<ProductInput>) =>
    (await api.put<ApiResponse<Product>>(ENDPOINTS.products.byId(id), input)).data,
  remove: async (id: string) =>
    (await api.delete<ApiResponse<{ _id: string }>>(ENDPOINTS.products.byId(id))).data,
};

export const productService: typeof productHttp = env.useMockApi ? productMock : productHttp;
