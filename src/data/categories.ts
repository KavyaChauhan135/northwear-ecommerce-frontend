import type { Category } from '@/types';
import { unsplash } from '@/utils/image';

export const CATEGORY_IDS = {
  jeans: '665f1a2b3c4d5e6f7a8b9c01',
  shirts: '665f1a2b3c4d5e6f7a8b9c02',
  tshirts: '665f1a2b3c4d5e6f7a8b9c03',
} as const;

export const categories: Category[] = [
  {
    _id: CATEGORY_IDS.jeans,
    name: 'Jeans',
    slug: 'jeans',
    description: 'Slim, straight and relaxed fits in durable denim.',
    image: unsplash('1542272604-787c3835535d', 900),
    createdAt: '2025-01-10T09:00:00.000Z',
    updatedAt: '2025-01-10T09:00:00.000Z',
  },
  {
    _id: CATEGORY_IDS.shirts,
    name: 'Shirts',
    slug: 'shirts',
    description: 'Oxford, linen and casual shirts for every day.',
    image: unsplash('1596755094514-f87e34085b2c', 900),
    createdAt: '2025-01-10T09:00:00.000Z',
    updatedAt: '2025-01-10T09:00:00.000Z',
  },
  {
    _id: CATEGORY_IDS.tshirts,
    name: 'T-Shirts',
    slug: 't-shirts',
    description: 'Soft cotton essentials, crew and polo necks.',
    image: unsplash('1521572163474-6864f9cf17ab', 900),
    createdAt: '2025-01-10T09:00:00.000Z',
    updatedAt: '2025-01-10T09:00:00.000Z',
  },
];
