import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import type { ApiResponse, CreateOrderPayload, Order, OrderStatus } from '@/types';
import { orderMock } from './mock/orderMock';

const orderHttp = {
  getAll: async () => (await api.get<ApiResponse<Order[]>>(ENDPOINTS.orders.root)).data,
  getMine: async () => (await api.get<ApiResponse<Order[]>>(ENDPOINTS.orders.mine)).data,
  create: async (payload: CreateOrderPayload) =>
    (await api.post<ApiResponse<Order>>(ENDPOINTS.orders.root, payload)).data,
  updateStatus: async (id: string, status: OrderStatus) =>
    (await api.patch<ApiResponse<Order>>(ENDPOINTS.orders.status(id), { status })).data,
};

export const orderService: typeof orderHttp = env.useMockApi ? orderMock : orderHttp;
