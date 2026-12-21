export const APP_NAME = 'Northwear';

/** localStorage keys. Only the guest cart is stored; auth tokens never are. */
export const STORAGE_KEYS = {
  cart: 'nw_cart',
} as const;

export const FREE_SHIPPING_THRESHOLD = 1999;
export const SHIPPING_FEE = 99;

export const ROUTES = {
  home: '/',
  shop: '/shop',
  product: (id: string) => `/product/${id}`,
  cart: '/cart',
  checkout: '/checkout',
  wishlist: '/wishlist',
  login: '/login',
  register: '/register',
  account: '/account',
  admin: '/admin',
} as const;

/** Colour presets offered in the admin product form. */
export const COLOR_PRESETS = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Grey', hex: '#9CA3AF' },
  { name: 'Charcoal', hex: '#374151' },
  { name: 'Navy', hex: '#1E3A5F' },
  { name: 'Blue', hex: '#3B6FB6' },
  { name: 'Light Blue', hex: '#A7C4E5' },
  { name: 'Olive', hex: '#556B2F' },
  { name: 'Beige', hex: '#D6C7A1' },
  { name: 'Brown', hex: '#6B4F3A' },
] as const;
