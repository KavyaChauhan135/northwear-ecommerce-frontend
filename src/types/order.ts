import type { MongoDocument } from './common';
import type { PageQuery, PaginatedResponse } from './api';
import type { ProductColor, Size } from './product';

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

interface OrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  size: Size;
  color: ProductColor;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
}

interface OrderUser {
  _id: string;
  name: string;
  email: string;
}

export interface Order extends MongoDocument {
  user: OrderUser;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  itemsPrice: number;
  shippingPrice: number;
  totalPrice: number;
  status: OrderStatus;
}

export interface CreateOrderPayload {
  items: OrderItem[];
  shippingAddress: ShippingAddress;
}

export interface OrderQuery extends PageQuery {
  status?: OrderStatus;
  search?: string;
}

export interface OrderListResponse extends PaginatedResponse<Order> {
  statusCounts: Record<OrderStatus, number>;
}
