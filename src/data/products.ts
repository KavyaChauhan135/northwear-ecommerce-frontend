import type { Product, ProductColor } from '@/types';
import { unsplash } from '@/utils/image';
import { CATEGORY_IDS } from './categories';

const C: Record<string, ProductColor> = {
  black: { name: 'Black', hex: '#111827' },
  white: { name: 'White', hex: '#FFFFFF' },
  grey: { name: 'Grey', hex: '#9CA3AF' },
  charcoal: { name: 'Charcoal', hex: '#374151' },
  navy: { name: 'Navy', hex: '#1E3A5F' },
  blue: { name: 'Blue', hex: '#3B6FB6' },
  lightBlue: { name: 'Light Blue', hex: '#A7C4E5' },
  olive: { name: 'Olive', hex: '#556B2F' },
  beige: { name: 'Beige', hex: '#D6C7A1' },
};

const IMG = {
  jeans: ['1542272604-787c3835535d', '1541099649105-f69ad21f3246', '1604176354204-9268737828e4', '1624378439575-d8705ad7ae80', '1565084888279-aca607ecce0c', '1475178626620-a4d074967452'],
  shirts: ['1596755094514-f87e34085b2c', '1602810318383-e386cc2a3ccf', '1620012253295-c15cc3e65df4', '1598033129183-c4f50c736f10', '1607345366928-199ea26cfe3e', '1603252109303-2751441dd157'],
  tshirts: ['1521572163474-6864f9cf17ab', '1583743814966-8936f5b7be1a', '1576566588028-4147f3842f27', '1503341504253-dff4815485f1', '1622445275463-afa2ab738c34', '1618354691373-d851c5c3a990'],
};

/** Picks three images from a pool, starting at `start`, so each product gets a small gallery. */
const gallery = (pool: string[], start: number) =>
  [0, 1, 2].map((offset) => unsplash(pool[(start + offset) % pool.length]));

const id = (n: number) => `665f2b3c4d5e6f7a8b9c0d${String(n).padStart(2, '0')}`;

export const products: Product[] = [
  // ---------- Jeans ----------
  {
    _id: id(1), name: 'Slim Fit Indigo Jeans', slug: 'slim-fit-indigo-jeans',
    description: 'A modern slim fit in deep indigo stretch denim. Sits below the waist with a tapered leg for a clean, sharp silhouette that works from office to weekend.',
    price: 2499, originalPrice: 2999, category: CATEGORY_IDS.jeans, images: gallery(IMG.jeans, 0),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.navy, C.black], stock: 42, rating: 4.5, numReviews: 128, isFeatured: true,
    createdAt: '2025-11-28T10:00:00.000Z', updatedAt: '2025-11-28T10:00:00.000Z',
  },
  {
    _id: id(2), name: 'Straight Leg Washed Jeans', slug: 'straight-leg-washed-jeans',
    description: 'Classic straight leg jeans with a light stone wash. Rigid cotton denim that softens and shapes to you over time.',
    price: 2199, category: CATEGORY_IDS.jeans, images: gallery(IMG.jeans, 1),
    sizes: ['M', 'L', 'XL', 'XXL'], colors: [C.lightBlue, C.blue], stock: 30, rating: 4.2, numReviews: 86, isFeatured: false,
    createdAt: '2025-10-14T10:00:00.000Z', updatedAt: '2025-10-14T10:00:00.000Z',
  },
  {
    _id: id(3), name: 'Relaxed Tapered Jeans', slug: 'relaxed-tapered-jeans',
    description: 'Roomy through the hip and thigh, tapered at the ankle. Mid-rise with a comfortable stretch for all-day wear.',
    price: 2699, originalPrice: 3199, category: CATEGORY_IDS.jeans, images: gallery(IMG.jeans, 2),
    sizes: ['S', 'M', 'L', 'XL'], colors: [C.blue, C.charcoal], stock: 25, rating: 4.4, numReviews: 54, isFeatured: true,
    createdAt: '2025-12-05T10:00:00.000Z', updatedAt: '2025-12-05T10:00:00.000Z',
  },
  {
    _id: id(4), name: 'Black Skinny Jeans', slug: 'black-skinny-jeans',
    description: 'Jet black skinny jeans with high recovery stretch that keeps its shape wash after wash.',
    price: 1999, category: CATEGORY_IDS.jeans, images: gallery(IMG.jeans, 3),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.black], stock: 60, rating: 4.1, numReviews: 203, isFeatured: false,
    createdAt: '2025-08-20T10:00:00.000Z', updatedAt: '2025-08-20T10:00:00.000Z',
  },
  {
    _id: id(5), name: 'Selvedge Raw Denim', slug: 'selvedge-raw-denim',
    description: 'Unwashed 14oz selvedge denim, woven on traditional shuttle looms. A premium pair built to fade beautifully.',
    price: 4499, category: CATEGORY_IDS.jeans, images: gallery(IMG.jeans, 4),
    sizes: ['M', 'L', 'XL'], colors: [C.navy], stock: 12, rating: 4.8, numReviews: 37, isFeatured: true,
    createdAt: '2025-12-10T10:00:00.000Z', updatedAt: '2025-12-10T10:00:00.000Z',
  },
  {
    _id: id(6), name: 'Grey Wash Slim Jeans', slug: 'grey-wash-slim-jeans',
    description: 'Soft grey wash slim jeans — a versatile alternative to blue denim that pairs with everything.',
    price: 2299, originalPrice: 2599, category: CATEGORY_IDS.jeans, images: gallery(IMG.jeans, 5),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.grey, C.charcoal], stock: 34, rating: 4.0, numReviews: 41, isFeatured: false,
    createdAt: '2025-09-02T10:00:00.000Z', updatedAt: '2025-09-02T10:00:00.000Z',
  },
  // ---------- Shirts ----------
  {
    _id: id(7), name: 'Oxford Button-Down Shirt', slug: 'oxford-button-down-shirt',
    description: 'A wardrobe staple in breathable cotton oxford cloth. Button-down collar, chest pocket and a tailored regular fit.',
    price: 1799, category: CATEGORY_IDS.shirts, images: gallery(IMG.shirts, 0),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.white, C.lightBlue], stock: 50, rating: 4.6, numReviews: 172, isFeatured: true,
    createdAt: '2025-11-15T10:00:00.000Z', updatedAt: '2025-11-15T10:00:00.000Z',
  },
  {
    _id: id(8), name: 'Linen Casual Shirt', slug: 'linen-casual-shirt',
    description: 'Lightweight pure linen shirt with a relaxed fit. Naturally cool and perfect for warm days.',
    price: 2199, originalPrice: 2599, category: CATEGORY_IDS.shirts, images: gallery(IMG.shirts, 1),
    sizes: ['M', 'L', 'XL', 'XXL'], colors: [C.beige, C.white, C.olive], stock: 28, rating: 4.3, numReviews: 64, isFeatured: false,
    createdAt: '2025-12-12T10:00:00.000Z', updatedAt: '2025-12-12T10:00:00.000Z',
  },
  {
    _id: id(9), name: 'Slim Fit Formal Shirt', slug: 'slim-fit-formal-shirt',
    description: 'Crisp easy-iron poplin with a spread collar. Slim through the body for a sharp, tucked-in look.',
    price: 1599, category: CATEGORY_IDS.shirts, images: gallery(IMG.shirts, 2),
    sizes: ['S', 'M', 'L', 'XL'], colors: [C.white, C.blue, C.black], stock: 45, rating: 4.2, numReviews: 99, isFeatured: false,
    createdAt: '2025-07-18T10:00:00.000Z', updatedAt: '2025-07-18T10:00:00.000Z',
  },
  {
    _id: id(10), name: 'Denim Overshirt', slug: 'denim-overshirt',
    description: 'A sturdy mid-weight denim shirt that layers over tees or works on its own. Two flap pockets.',
    price: 2499, category: CATEGORY_IDS.shirts, images: gallery(IMG.shirts, 3),
    sizes: ['M', 'L', 'XL', 'XXL'], colors: [C.blue, C.navy], stock: 20, rating: 4.5, numReviews: 48, isFeatured: true,
    createdAt: '2025-12-01T10:00:00.000Z', updatedAt: '2025-12-01T10:00:00.000Z',
  },
  {
    _id: id(11), name: 'Checked Flannel Shirt', slug: 'checked-flannel-shirt',
    description: 'Brushed cotton flannel in a subtle check. Soft, warm and ideal for cooler evenings.',
    price: 1899, originalPrice: 2299, category: CATEGORY_IDS.shirts, images: gallery(IMG.shirts, 4),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.charcoal, C.navy], stock: 32, rating: 4.4, numReviews: 77, isFeatured: false,
    createdAt: '2025-10-03T10:00:00.000Z', updatedAt: '2025-10-03T10:00:00.000Z',
  },
  {
    _id: id(12), name: 'Mandarin Collar Shirt', slug: 'mandarin-collar-shirt',
    description: 'A clean band-collar shirt in soft cotton. Minimal, modern and easy to dress up or down.',
    price: 1699, category: CATEGORY_IDS.shirts, images: gallery(IMG.shirts, 5),
    sizes: ['S', 'M', 'L', 'XL'], colors: [C.white, C.black, C.olive], stock: 38, rating: 4.1, numReviews: 29, isFeatured: false,
    createdAt: '2025-12-15T10:00:00.000Z', updatedAt: '2025-12-15T10:00:00.000Z',
  },
  // ---------- T-Shirts ----------
  {
    _id: id(13), name: 'Essential Crew Neck Tee', slug: 'essential-crew-neck-tee',
    description: 'Heavyweight 220gsm combed cotton tee with a structured crew neck. The everyday essential, done right.',
    price: 799, category: CATEGORY_IDS.tshirts, images: gallery(IMG.tshirts, 0),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.white, C.black, C.grey, C.navy], stock: 120, rating: 4.7, numReviews: 310, isFeatured: true,
    createdAt: '2025-11-20T10:00:00.000Z', updatedAt: '2025-11-20T10:00:00.000Z',
  },
  {
    _id: id(14), name: 'Oversized Graphic Tee', slug: 'oversized-graphic-tee',
    description: 'Dropped shoulders and a boxy oversized fit with a small minimal print on the chest.',
    price: 999, originalPrice: 1299, category: CATEGORY_IDS.tshirts, images: gallery(IMG.tshirts, 1),
    sizes: ['M', 'L', 'XL', 'XXL'], colors: [C.black, C.white], stock: 70, rating: 4.3, numReviews: 142, isFeatured: false,
    createdAt: '2025-12-08T10:00:00.000Z', updatedAt: '2025-12-08T10:00:00.000Z',
  },
  {
    _id: id(15), name: 'Classic Pique Polo', slug: 'classic-pique-polo',
    description: 'A timeless polo in breathable cotton pique, with a two-button placket and ribbed collar.',
    price: 1299, category: CATEGORY_IDS.tshirts, images: gallery(IMG.tshirts, 2),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.navy, C.white, C.olive], stock: 55, rating: 4.4, numReviews: 88, isFeatured: true,
    createdAt: '2025-09-25T10:00:00.000Z', updatedAt: '2025-09-25T10:00:00.000Z',
  },
  {
    _id: id(16), name: 'V-Neck Cotton Tee', slug: 'v-neck-cotton-tee',
    description: 'Soft, lightweight jersey tee with a clean V-neck. Great on its own or as a layering piece.',
    price: 699, category: CATEGORY_IDS.tshirts, images: gallery(IMG.tshirts, 3),
    sizes: ['S', 'M', 'L', 'XL'], colors: [C.grey, C.black, C.white], stock: 90, rating: 4.0, numReviews: 61, isFeatured: false,
    createdAt: '2025-06-30T10:00:00.000Z', updatedAt: '2025-06-30T10:00:00.000Z',
  },
  {
    _id: id(17), name: 'Henley Long Sleeve Tee', slug: 'henley-long-sleeve-tee',
    description: 'Waffle-knit cotton henley with a three-button placket. A step up from the basic long sleeve.',
    price: 1199, originalPrice: 1499, category: CATEGORY_IDS.tshirts, images: gallery(IMG.tshirts, 4),
    sizes: ['M', 'L', 'XL', 'XXL'], colors: [C.charcoal, C.beige], stock: 40, rating: 4.5, numReviews: 53, isFeatured: false,
    createdAt: '2025-12-14T10:00:00.000Z', updatedAt: '2025-12-14T10:00:00.000Z',
  },
  {
    _id: id(18), name: 'Pocket Tee', slug: 'pocket-tee',
    description: 'Garment-dyed cotton tee with a patch chest pocket and a lived-in feel from day one.',
    price: 849, category: CATEGORY_IDS.tshirts, images: gallery(IMG.tshirts, 5),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: [C.olive, C.navy, C.white], stock: 75, rating: 4.2, numReviews: 46, isFeatured: false,
    createdAt: '2025-10-22T10:00:00.000Z', updatedAt: '2025-10-22T10:00:00.000Z',
  },
];
