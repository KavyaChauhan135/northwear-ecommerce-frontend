import { Link, NavLink, Outlet } from 'react-router-dom';
import { FiArrowLeft, FiBox, FiGrid, FiShoppingCart, FiTag, FiUsers } from 'react-icons/fi';
import { APP_NAME, ROUTES } from '@/constants';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';
import Avatar from '../common/Avatar';

const NAV = [
  { to: '', label: 'Overview', icon: FiGrid, end: true },
  { to: 'products', label: 'Products', icon: FiBox },
  { to: 'categories', label: 'Categories', icon: FiTag },
  { to: 'orders', label: 'Orders', icon: FiShoppingCart },
  { to: 'users', label: 'Users', icon: FiUsers },
];

const AdminLayout = () => {
  const user = useAppSelector(selectCurrentUser);
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <aside className="border-b border-gray-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between px-4 lg:px-6">
          <Link to={ROUTES.admin} className="font-bold tracking-tight text-gray-900">
            {APP_NAME.toUpperCase()} <span className="font-normal text-gray-400">Admin</span>
          </Link>
          <Link to={ROUTES.home} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 lg:hidden">
            <FiArrowLeft size={14} /> Store
          </Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-3 lg:flex-1 lg:flex-col lg:px-4 lg:pb-0" aria-label="Admin">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={label} to={to} end={end} className={linkClass}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden border-t border-gray-200 p-4 lg:block">
          <div className="flex items-center gap-3">
            <Avatar name={user?.firstName} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
              <p className="truncate text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>
          <Link to={ROUTES.home} className="mt-4 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
            <FiArrowLeft size={14} /> Back to store
          </Link>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
