import type { ApiError, ApiResponse, Category, Order, Product } from '@/types';
import { STORAGE_KEYS } from '@/constants';
import { storage } from '@/utils/storage';
import { categories } from '@/data/categories';
import { products } from '@/data/products';
import { users, type MockUserRecord } from '@/data/users';
import { orders } from '@/data/orders';

/**
 * In-browser "database" for mock mode. Seeded from the files in src/data and
 * persisted to localStorage so admin edits, registrations and orders survive reloads.
 */
interface MockDatabase {
  version: number;
  products: Product[];
  categories: Category[];
  users: MockUserRecord[];
  orders: Order[];
}

const DB_VERSION = 1;

const seed = (): MockDatabase => structuredClone({ version: DB_VERSION, products, categories, users, orders });

const load = (): MockDatabase => {
  const saved = storage.get<MockDatabase | null>(STORAGE_KEYS.mockDb, null);
  return saved && saved.version === DB_VERSION ? saved : seed();
};

export const db: MockDatabase = load();

export const persistDb = () => storage.set(STORAGE_KEYS.mockDb, db);

export const resetDb = () => {
  Object.assign(db, seed());
  persistDb();
};

// ---------- helpers that mimic a REST backend ----------

/** Simulates network latency. */
export const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

export const ok = <T>(data: T, message?: string): ApiResponse<T> => ({ success: true, data: structuredClone(data), message });

/** Throws an ApiError, like a rejected Axios call after the interceptor. */
export function fail(message: string, status = 400): never {
  const error: ApiError = { message, status };
  throw error;
}

/** 24-char hex id, same shape as a MongoDB ObjectId. */
export const objectId = (): string => {
  const timestamp = Math.floor(Date.now() / 1000).toString(16);
  let rest = '';
  for (let i = 0; i < 16; i++) rest += Math.floor(Math.random() * 16).toString(16);
  return (timestamp + rest).slice(0, 24);
};

export const nowIso = () => new Date().toISOString();

export const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
