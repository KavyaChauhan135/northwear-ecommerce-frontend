/** Single source of truth for the REST paths of the Express API. */
export const ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
  },
  products: {
    root: '/products',
    byId: (idOrSlug: string) => `/products/${idOrSlug}`,
  },
  categories: {
    root: '/categories',
    byId: (idOrSlug: string) => `/categories/${idOrSlug}`,
  },
  users: {
    root: '/users',
    byId: (id: string) => `/users/${id}`,
  },
  cart: {
    root: '/cart',
    items: '/cart/items',
    item: (itemId: string) => `/cart/items/${itemId}`,
    merge: '/cart/merge',
  },
  wishlist: {
    root: '/wishlist',
    item: (productId: string) => `/wishlist/${productId}`,
  },
  orders: {
    root: '/orders',
    mine: '/orders/mine',
    status: (id: string) => `/orders/${id}/status`,
  },
  admin: {
    stats: '/admin/stats',
  },
} as const;
