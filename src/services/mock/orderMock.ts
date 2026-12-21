import type { ApiResponse, CreateOrderPayload, Order, OrderStatus } from '@/types';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/constants';
import { db, delay, fail, nowIso, objectId, ok, persistDb } from './mockDb';
import { getUserFromToken } from './authMock';

const byNewest = (a: Order, b: Order) => Date.parse(b.createdAt) - Date.parse(a.createdAt);

export const orderMock = {
  async getAll(): Promise<ApiResponse<Order[]>> {
    await delay();
    if (getUserFromToken().role !== 'admin') fail('Admin access required', 403);
    return ok([...db.orders].sort(byNewest));
  },

  async getMine(): Promise<ApiResponse<Order[]>> {
    await delay();
    const user = getUserFromToken();
    return ok(db.orders.filter((o) => o.user._id === user._id).sort(byNewest));
  },

  async create(payload: CreateOrderPayload): Promise<ApiResponse<Order>> {
    await delay(600);
    const user = getUserFromToken();
    if (payload.items.length === 0) fail('Your cart is empty', 400);

    // Validate stock and use server-side prices, like a real backend would.
    for (const item of payload.items) {
      const product = db.products.find((p) => p._id === item.product);
      if (!product) fail(`"${item.name}" is no longer available`, 404);
      if (product!.stock < item.quantity) fail(`Only ${product!.stock} left of "${item.name}"`, 409);
      item.price = product!.price;
    }
    payload.items.forEach((item) => {
      const product = db.products.find((p) => p._id === item.product)!;
      product.stock -= item.quantity;
    });

    const itemsPrice = payload.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const timestamp = nowIso();
    const order: Order = {
      _id: objectId(),
      user: { _id: user._id, name: `${user.firstName} ${user.lastName}`, email: user.email },
      items: payload.items,
      shippingAddress: payload.shippingAddress,
      itemsPrice,
      shippingPrice,
      totalPrice: itemsPrice + shippingPrice,
      status: 'pending',
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.orders.push(order);
    persistDb();
    return ok(order, 'Order placed successfully');
  },

  async updateStatus(id: string, status: OrderStatus): Promise<ApiResponse<Order>> {
    await delay();
    if (getUserFromToken().role !== 'admin') fail('Admin access required', 403);
    const order = db.orders.find((o) => o._id === id);
    if (!order) return fail('Order not found', 404);
    order.status = status;
    order.updatedAt = nowIso();
    persistDb();
    return ok(order, 'Order status updated');
  },
};
