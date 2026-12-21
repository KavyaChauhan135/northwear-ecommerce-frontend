import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiEye } from 'react-icons/fi';
import type { Order, OrderStatus } from '@/types';
import { ORDER_STATUSES } from '@/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAllOrders, updateOrderStatus } from '@/store/slices/orderSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate, formatPrice } from '@/utils/format';
import { AdminPageHeader, IconButton, Panel, Table, TableEmpty } from '@/components/admin/AdminUI';
import Modal from '@/components/common/Modal';
import StatusBadge from '@/components/common/StatusBadge';
import ProductImage from '@/components/common/ProductImage';
import Pagination from '@/components/common/Pagination';
import { PageLoader } from '@/components/common/Spinner';

const AdminOrders = () => {
  useDocumentTitle('Manage orders');
  const dispatch = useAppDispatch();
  const { all: orders, pagination, statusCounts, status } = useAppSelector((s) => s.orders);
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  // The page belongs to the current status filter: switching filters starts on page 1.
  const [pageState, setPageState] = useState({ filter: '' as OrderStatus | '', page: 1 });
  const page = pageState.filter === filter ? pageState.page : 1;
  const [viewing, setViewing] = useState<Order | null>(null);

  useEffect(() => {
    dispatch(fetchAllOrders({ status: filter || undefined, page, limit: 20 }));
  }, [dispatch, filter, page]);

  const totalOrders = Object.values(statusCounts).reduce((sum, n) => sum + n, 0);

  const changeStatus = async (order: Order, next: OrderStatus) => {
    try {
      await dispatch(updateOrderStatus({ id: order._id, status: next })).unwrap();
      toast.success(`Order #${order._id.slice(-8).toUpperCase()} marked as ${next}`);
    } catch (message) {
      toast.error(String(message));
    }
  };

  const filterButton = (value: OrderStatus | '', label: string) => (
    <button
      key={label}
      onClick={() => setFilter(value)}
      className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium capitalize ${
        filter === value ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:ring-gray-400'
      }`}
    >
      {label} ({value ? statusCounts[value] : totalOrders})
    </button>
  );

  return (
    <>
      <AdminPageHeader title="Orders" subtitle="Track orders and update their status." />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {filterButton('', 'All')}
        {ORDER_STATUSES.map((s) => filterButton(s, s))}
      </div>

      {status === 'loading' && orders.length === 0 ? (
        <PageLoader />
      ) : (
        <Panel>
          <Table head={['Order', 'Customer', 'Date', 'Items', 'Total', 'Status', '']}>
            {orders.length === 0 ? (
              <TableEmpty colSpan={7} message="No orders found." />
            ) : (
              orders.map((o) => (
                <tr key={o._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono text-xs text-gray-900">#{o._id.slice(-8).toUpperCase()}</td>
                  <td className="px-5 py-3">
                    <p className="text-gray-900">{o.user.name}</p>
                    <p className="text-xs text-gray-500">{o.user.email}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3 text-gray-700">{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{formatPrice(o.totalPrice)}</td>
                  <td className="px-5 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => changeStatus(o, e.target.value as OrderStatus)}
                      aria-label="Order status"
                      className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs capitalize focus:border-accent focus:outline-none"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <IconButton label="View order" onClick={() => setViewing(o)}>
                      <FiEye size={15} />
                    </IconButton>
                  </td>
                </tr>
              ))
            )}
          </Table>
        </Panel>
      )}
      <Pagination
        pagination={pagination}
        onPageChange={(next) => setPageState({ filter, page: next })}
        disabled={status === 'loading'}
      />

      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={`Order #${viewing?._id.slice(-8).toUpperCase() ?? ''}`} size="lg">
        {viewing && (
          <div className="space-y-6 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-gray-500">Placed {formatDate(viewing.createdAt)}</p>
              <StatusBadge status={viewing.status} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-md bg-gray-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">Customer</p>
                <p className="text-gray-900">{viewing.user.name}</p>
                <p className="text-gray-500">{viewing.user.email}</p>
              </div>
              <div className="rounded-md bg-gray-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">Ship to</p>
                <p className="text-gray-900">{viewing.shippingAddress.fullName}</p>
                <p className="text-gray-500">
                  {viewing.shippingAddress.address}, {viewing.shippingAddress.city} {viewing.shippingAddress.postalCode}
                </p>
                <p className="text-gray-500">{viewing.shippingAddress.phone}</p>
              </div>
            </div>
            <ul className="divide-y divide-gray-100 border-y border-gray-100">
              {viewing.items.map((item, i) => (
                <li key={`${item.product}-${i}`} className="flex items-center gap-3 py-3">
                  <ProductImage src={item.image} alt="" className="h-12 w-10 rounded" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.size} · {item.color.name} · {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="ml-auto max-w-xs space-y-1">
              <div className="flex justify-between"><dt className="text-gray-500">Items</dt><dd>{formatPrice(viewing.itemsPrice)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Shipping</dt><dd>{viewing.shippingPrice ? formatPrice(viewing.shippingPrice) : 'Free'}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPrice(viewing.totalPrice)}</dd></div>
            </dl>
          </div>
        )}
      </Modal>
    </>
  );
};

export default AdminOrders;
