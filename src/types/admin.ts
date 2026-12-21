import type { Order } from './order';
import type { Product } from './product';

/** Response of GET /admin/stats. */
export interface AdminStats {
  revenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  totalCategories: number;
  totalUsers: number;
  customers: number;
  lowStock: Product[];
  recentOrders: Order[];
}
