import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiGrid, FiLogOut, FiUser } from 'react-icons/fi';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser, selectSessionReady } from '@/store/selectors';
import { logoutUser } from '@/store/slices/authSlice';
import { useClickOutside } from '@/hooks/useClickOutside';
import { fullName } from '@/utils/format';
import Avatar from '../common/Avatar';

const UserMenu = () => {
  const user = useAppSelector(selectCurrentUser);
  const sessionReady = useAppSelector(selectSessionReady);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  if (!user) {
    // While the startup session check runs, keep the space but hide the link (no Login → avatar flash).
    return (
      <Link
        to={ROUTES.login}
        aria-hidden={!sessionReady}
        className={`flex h-10 items-center gap-2 rounded-md px-2 text-sm font-medium text-gray-700 hover:text-gray-900 sm:px-3 ${sessionReady ? '' : 'invisible'}`}
      >
        <FiUser size={18} />
        <span className="hidden sm:inline">Login</span>
      </Link>
    );
  }

  const handleLogout = async () => {
    close();
    await dispatch(logoutUser());
    toast.info('You have been logged out');
    navigate(ROUTES.home);
  };

  const itemClass = 'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center rounded-full p-1 focus-visible:outline-2 focus-visible:outline-accent"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
      >
        <Avatar name={user.firstName} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
            <Avatar name={user.firstName} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{fullName(user)}</p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
          <Link to={ROUTES.account} onClick={close} className={itemClass} role="menuitem">
            <FiUser size={16} /> My account
          </Link>
          {user.role === 'admin' && (
            <Link to={ROUTES.admin} onClick={close} className={itemClass} role="menuitem">
              <FiGrid size={16} /> Admin dashboard
            </Link>
          )}
          <button onClick={handleLogout} className={`${itemClass} border-t border-gray-100`} role="menuitem">
            <FiLogOut size={16} /> Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
