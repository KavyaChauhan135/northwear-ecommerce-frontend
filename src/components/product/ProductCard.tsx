import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import type { Product } from '@/types';
import { ROUTES } from '@/constants';
import { useAppSelector } from '@/store/hooks';
import { selectCategoryMap } from '@/store/selectors';
import { useWishlist } from '@/hooks/useWishlist';
import { discountPercent } from '@/utils/format';
import ProductImage from '../common/ProductImage';
import Price from '../common/Price';
import Rating from '../common/Rating';

const ProductCard = ({ product }: { product: Product }) => {
  const categoryMap = useAppSelector(selectCategoryMap);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wished = isInWishlist(product._id);
  const discount = discountPercent(product.price, product.originalPrice);

  return (
    <article className="group relative flex flex-col">
      <Link to={ROUTES.product(product._id)} className="relative block overflow-hidden rounded-lg bg-gray-100">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className="aspect-[4/5] w-full transition-opacity duration-300 group-hover:opacity-90"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded bg-white px-2 py-0.5 text-xs font-medium text-gray-900">-{discount}%</span>
        )}
        {product.stock === 0 && (
          <span className="absolute bottom-3 left-3 rounded bg-gray-900 px-2 py-0.5 text-xs font-medium text-white">Sold out</span>
        )}
      </Link>

      <button
        type="button"
        onClick={() => toggleWishlist(product)}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={wished}
        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm hover:text-gray-900"
      >
        {wished ? <FaHeart className="text-accent" size={15} /> : <FaRegHeart size={15} />}
      </button>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        <p className="text-xs uppercase tracking-wide text-gray-500">{categoryMap[product.category]?.name ?? 'Uncategorised'}</p>
        <Link to={ROUTES.product(product._id)} className="line-clamp-1 text-sm font-medium text-gray-900 hover:text-accent">
          {product.name}
        </Link>
        <Price price={product.price} originalPrice={product.originalPrice} />
        <Rating value={product.rating} count={product.numReviews} size={11} />
      </div>
    </article>
  );
};

export const ProductCardSkeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-[4/5] rounded-lg bg-gray-100" />
    <div className="mt-3 h-3 w-1/3 rounded bg-gray-100" />
    <div className="mt-2 h-4 w-3/4 rounded bg-gray-100" />
    <div className="mt-2 h-4 w-1/4 rounded bg-gray-100" />
  </div>
);

export default ProductCard;
