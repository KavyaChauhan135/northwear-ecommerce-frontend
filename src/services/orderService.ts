import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, CreateOrderPayload, Order, OrderListResponse, OrderQuery, OrderStatus } from '@/types';

export const orderService = {
  create: async (payload: CreateOrderPayload) => (await api.post<ApiResponse<Order>>(ENDPOINTS.orders.root, payload)).data,
  getMine: async () => (await api.get<ApiResponse<Order[]>>(ENDPOINTS.orders.mine)).data,

  // ---------- admin ----------
  getAll: async (query: OrderQuery = {}) => (await api.get<OrderListResponse>(ENDPOINTS.orders.root, { params: query })).data,
  updateStatus: async (id: string, status: OrderStatus) =>
    (await api.patch<ApiResponse<Order>>(ENDPOINTS.orders.status(id), { status })).data,
};
