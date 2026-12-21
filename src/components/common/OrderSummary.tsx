import type { ReactNode } from 'react';
import { FREE_SHIPPING_THRESHOLD } from '@/constants';
import { formatPrice } from '@/utils/format';

interface OrderSummaryProps {
  subtotal: number;
  shipping: number;
  total: number;
  itemCount: number;
  children?: ReactNode;
}

const OrderSummary = ({ subtotal, shipping, total, itemCount, children }: OrderSummaryProps) => {
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
      <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-600">Subtotal ({itemCount} items)</dt>
          <dd className="font-medium text-gray-900">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-600">Shipping</dt>
          <dd className="font-medium text-gray-900">{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
        </div>
        {remaining > 0 && subtotal > 0 && (
          <p className="rounded-md bg-accent-soft px-3 py-2 text-xs text-accent">Add {formatPrice(remaining)} more for free shipping.</p>
        )}
        <div className="flex justify-between border-t border-gray-200 pt-3 text-base">
          <dt className="font-semibold text-gray-900">Total</dt>
          <dd className="font-semibold text-gray-900">{formatPrice(total)}</dd>
        </div>
      </dl>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
};

export default OrderSummary;
