import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiBox, FiDollarSign, FiShoppingCart, FiUsers } from 'react-icons/fi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAllOrders } from '@/store/slices/orderSlice';
import { fetchUsers } from '@/store/slices/userSlice';
import { useCatalog } from '@/hooks/useCatalog';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate, formatPrice } from '@/utils/format';
import { AdminPageHeader, Panel, StatCard, Table, TableEmpty } from '@/components/admin/AdminUI';
import StatusBadge from '@/components/common/StatusBadge';
import ProductImage from '@/components/common/ProductImage';

const AdminOverview = () => {
  useDocumentTitle('Admin dashboard');
  const dispatch = useAppDispatch();
  const { products, categories } = useCatalog();
  const orders = useAppSelector((s) => s.orders.all);
  const users = useAppSelector((s) => s.users.items);

  useEffect(() => {
    dispatch(fetchAllOrders());
    dispatch(fetchUsers());
  }, [dispatch]);

  const revenue = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.totalPrice, 0),
    [orders],
  );
  const pending = orders.filter((o) => o.status === 'pending').length;
  const lowStock = useMemo(() => [...products].filter((p) => p.stock < 15).sort((a, b) => a.stock - b.stock).slice(0, 5), [products]);

  return (
    <>
      <AdminPageHeader title="Overview" subtitle="A quick look at how the store is doing." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatPrice(revenue)} icon={FiDollarSign} hint="Excluding cancelled orders" />
        <StatCard label="Orders" value={orders.length} icon={FiShoppingCart} hint={`${pending} pending`} />
        <StatCard label="Products" value={products.length} icon={FiBox} hint={`${categories.length} categories`} />
        <StatCard label="Customers" value={users.filter((u) => u.role === 'user').length} icon={FiUsers} hint={`${users.length} total accounts`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel
          title="Recent orders"
          action={
            <Link to="orders" className="text-sm font-medium text-accent hover:underline">
              View all
            </Link>
          }
        >
          <Table head={['Order', 'Customer', 'Date', 'Total', 'Status']}>
            {orders.length === 0 ? (
              <TableEmpty colSpan={5} message="No orders yet." />
            ) : (
              orders.slice(0, 5).map((o) => (
                <tr key={o._id}>
                  <td className="px-5 py-3 font-mono text-xs text-gray-900">#{o._id.slice(-8).toUpperCase()}</td>
                  <td className="px-5 py-3 text-gray-700">{o.user.name}</td>
                  <td className="px-5 py-3 text-gray-500">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{formatPrice(o.totalPrice)}</td>
                  <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))
            )}
          </Table>
        </Panel>

        <Panel
          title="Low stock"
          action={
            <Link to="products" className="text-sm font-medium text-accent hover:underline">
              Manage
            </Link>
          }
        >
          {lowStock.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-gray-500">All products are well stocked.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {lowStock.map((p) => (
                <li key={p._id} className="flex items-center gap-3 px-5 py-3">
                  <ProductImage src={p.images[0]} alt="" className="h-10 w-8 rounded" />
                  <p className="min-w-0 flex-1 truncate text-sm text-gray-900">{p.name}</p>
                  <span className={`text-sm font-medium ${p.stock === 0 ? 'text-red-600' : 'text-amber-600'}`}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
};

export default AdminOverview;
