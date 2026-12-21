import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, Product, ProductInput, ProductListResponse, ProductQuery } from '@/types';

export const productService = {
  /** Search, filter, sort and paginate. `category` accepts an _id or a slug. */
  getAll: async (query: ProductQuery = {}) =>
    (await api.get<ProductListResponse>(ENDPOINTS.products.root, { params: query })).data,
  getById: async (idOrSlug: string) => (await api.get<ApiResponse<Product>>(ENDPOINTS.products.byId(idOrSlug))).data,
  create: async (input: ProductInput) => (await api.post<ApiResponse<Product>>(ENDPOINTS.products.root, input)).data,
  update: async (id: string, input: Partial<ProductInput>) =>
    (await api.put<ApiResponse<Product>>(ENDPOINTS.products.byId(id), input)).data,
  remove: async (id: string) => (await api.delete<ApiResponse<{ _id: string }>>(ENDPOINTS.products.byId(id))).data,
};
