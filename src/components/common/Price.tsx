import { discountPercent, formatPrice } from '@/utils/format';

interface PriceProps {
  price: number;
  originalPrice?: number;
  size?: 'sm' | 'lg';
}

const Price = ({ price, originalPrice, size = 'sm' }: PriceProps) => {
  const discount = discountPercent(price, originalPrice);
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={`font-semibold text-gray-900 ${size === 'lg' ? 'text-2xl' : 'text-sm'}`}>{formatPrice(price)}</span>
      {discount > 0 && (
        <>
          <span className={`text-gray-400 line-through ${size === 'lg' ? 'text-base' : 'text-xs'}`}>{formatPrice(originalPrice!)}</span>
          <span className={`font-medium text-accent ${size === 'lg' ? 'text-sm' : 'text-xs'}`}>{discount}% off</span>
        </>
      )}
    </div>
  );
};

export default Price;
