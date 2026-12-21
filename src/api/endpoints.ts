/** Single source of truth for REST paths of the future Express API. */
export const ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    me: '/auth/me',
    logout: '/auth/logout',
  },
  products: {
    root: '/products',
    byId: (id: string) => `/products/${id}`,
  },
  categories: {
    root: '/categories',
    byId: (id: string) => `/categories/${id}`,
  },
  users: {
    root: '/users',
    byId: (id: string) => `/users/${id}`,
  },
  orders: {
    root: '/orders',
    mine: '/orders/mine',
    byId: (id: string) => `/orders/${id}`,
    status: (id: string) => `/orders/${id}/status`,
  },
} as const;
