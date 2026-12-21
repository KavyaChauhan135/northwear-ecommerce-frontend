import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import type { Category } from '@/types';
import { ROUTES } from '@/constants';
import ProductImage from '../common/ProductImage';

interface CategoryCardProps {
  category: Category;
  productCount?: number;
}

const CategoryCard = ({ category, productCount }: CategoryCardProps) => (
  <Link to={`${ROUTES.shop}?category=${category.slug}`} className="group block overflow-hidden rounded-lg border border-gray-200 bg-white">
    <ProductImage src={category.image} alt={category.name} className="aspect-[4/3] w-full" />
    <div className="flex items-center justify-between gap-3 p-4">
      <div>
        <h3 className="font-semibold text-gray-900">{category.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-gray-500">
          {productCount !== undefined ? `${productCount} products` : category.description}
        </p>
      </div>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-colors group-hover:border-gray-900 group-hover:bg-gray-900 group-hover:text-white">
        <FiArrowRight size={16} />
      </span>
    </div>
  </Link>
);

export default CategoryCard;
