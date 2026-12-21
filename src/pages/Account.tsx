import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage } from 'react-icons/fi';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';
import { fetchMyOrders } from '@/store/slices/orderSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate, formatPrice, fullName } from '@/utils/format';
import Avatar from '@/components/common/Avatar';
import EmptyState from '@/components/common/EmptyState';
import StatusBadge from '@/components/common/StatusBadge';
import ProductImage from '@/components/common/ProductImage';
import { PageLoader } from '@/components/common/Spinner';

const Account = () => {
  useDocumentTitle('My account');
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const { mine, status } = useAppSelector((s) => s.orders);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  if (!user) return null;

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-6">
        <Avatar name={user.firstName} size="lg" />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold text-gray-900">{fullName(user)}</h1>
          <p className="truncate text-sm text-gray-500">{user.email}</p>
          <p className="mt-1 text-xs text-gray-400">
            Member since {formatDate(user.createdAt)} · <span className="capitalize">{user.role}</span>
          </p>
        </div>
        {user.role === 'admin' && (
          <Link
            to={ROUTES.admin}
            className="ml-auto hidden rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 sm:block"
          >
            Admin dashboard
          </Link>
        )}
      </div>

      <h2 className="mb-4 mt-10 text-xl font-semibold text-gray-900">My orders</h2>
      {status === 'loading' && mine.length === 0 ? (
        <PageLoader />
      ) : mine.length === 0 ? (
        <EmptyState
          icon={<FiPackage />}
          title="No orders yet"
          message="When you place an order it will appear here."
          action={
            <Link to={ROUTES.shop} className="text-sm font-medium text-accent hover:underline">
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {mine.map((order) => (
            <div key={order._id} className="overflow-hidden rounded-lg border border-gray-200">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-5 py-3 text-sm">
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  <span className="text-gray-500">
                    Order <span className="font-mono text-gray-900">#{order._id.slice(-8).toUpperCase()}</span>
                  </span>
                  <span className="text-gray-500">Placed {formatDate(order.createdAt)}</span>
                  <span className="font-medium text-gray-900">{formatPrice(order.totalPrice)}</span>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <ul className="divide-y divide-gray-100 px-5">
                {order.items.map((item, i) => (
                  <li key={`${item.product}-${i}`} className="flex items-center gap-4 py-3">
                    <ProductImage src={item.image} alt="" className="h-14 w-11 rounded" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">
                        {item.size} · {item.color.name} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Account;
