import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCartCount, selectCartItems, selectCartTotals } from '@/store/selectors';
import { emptyCart, removeFromCart, updateQuantity } from '@/store/slices/cartSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatPrice } from '@/utils/format';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import ProductImage from '@/components/common/ProductImage';
import QuantitySelector from '@/components/common/QuantitySelector';
import OrderSummary from '@/components/common/OrderSummary';

const Cart = () => {
  useDocumentTitle('Cart');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const items = useAppSelector(selectCartItems);
  const count = useAppSelector(selectCartCount);
  const totals = useAppSelector(selectCartTotals);
  const syncing = useAppSelector((s) => s.cart.syncing);

  /** Runs a cart thunk and shows a toast for the outcome. */
  const runCartAction = async (action: () => Promise<unknown>, success?: string) => {
    try {
      await action();
      if (success) toast.info(success);
    } catch (message) {
      toast.error(String(message));
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<FiShoppingBag />}
          title="Your cart is empty"
          message="Looks like you haven't added anything yet."
          action={<Button onClick={() => navigate(ROUTES.shop)}>Start shopping</Button>}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8 flex items-end justify-between">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Shopping cart</h1>
        <button
          onClick={() => runCartAction(() => dispatch(emptyCart()).unwrap(), 'Cart cleared')}
          disabled={syncing}
          className="text-sm text-gray-500 hover:text-red-600"
        >
          Clear cart
        </button>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-gray-200 border-y border-gray-200">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 py-6 sm:gap-6">
              <Link to={ROUTES.product(item.productId)} className="shrink-0 overflow-hidden rounded-md">
                <ProductImage src={item.image} alt={item.name} className="h-32 w-24 sm:h-36 sm:w-28" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div className="min-w-0">
                    <Link to={ROUTES.product(item.productId)} className="font-medium text-gray-900 hover:text-accent">
                      {item.name}
                    </Link>
                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                      <span className="inline-block h-3 w-3 rounded-full border border-gray-300" style={{ backgroundColor: item.color.hex }} />
                      {item.color.name} · Size {item.size}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">{formatPrice(item.price)} each</p>
                  </div>
                  <p className="shrink-0 font-semibold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <QuantitySelector
                    size="sm"
                    value={item.quantity}
                    max={item.stock}
                    onChange={(quantity) => runCartAction(() => dispatch(updateQuantity({ id: item.id, quantity })).unwrap())}
                  />
                  <button
                    onClick={() =>
                      runCartAction(() => dispatch(removeFromCart(item.id)).unwrap(), `${item.name} removed from cart`)
                    }
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600"
                  >
                    <FiTrash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary {...totals} itemCount={count}>
            <Button fullWidth size="lg" onClick={() => navigate(ROUTES.checkout)}>
              Proceed to checkout
            </Button>
            <Link to={ROUTES.shop} className="mt-3 block text-center text-sm font-medium text-accent hover:underline">
              Continue shopping
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
};

export default Cart;
