import type { Product } from '@/types';
import ProductCard, { ProductCardSkeleton } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  skeletonCount?: number;
  columns?: 3 | 4;
}

const ProductGrid = ({ products, loading = false, skeletonCount = 8, columns = 4 }: ProductGridProps) => {
  const cols = columns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 ${cols}`}>
      {loading
        ? Array.from({ length: skeletonCount }, (_, i) => <ProductCardSkeleton key={i} />)
        : products.map((product) => <ProductCard key={product._id} product={product} />)}
    </div>
  );
};

export default ProductGrid;
