import api from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, WishlistItem } from '@/types';

export const wishlistService = {
  get: async () => (await api.get<ApiResponse<WishlistItem[]>>(ENDPOINTS.wishlist.root)).data,
  add: async (productId: string) => (await api.post<ApiResponse<WishlistItem[]>>(ENDPOINTS.wishlist.item(productId))).data,
  remove: async (productId: string) => (await api.delete<ApiResponse<WishlistItem[]>>(ENDPOINTS.wishlist.item(productId))).data,
  clear: async () => (await api.delete<ApiResponse<WishlistItem[]>>(ENDPOINTS.wishlist.root)).data,
};
