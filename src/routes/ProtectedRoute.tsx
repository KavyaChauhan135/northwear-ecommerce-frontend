import { Navigate, Outlet, useLocation, type Location } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAppSelector } from '@/store/hooks';
import { selectIsAdmin, selectIsAuthenticated } from '@/store/selectors';

/** Requires a logged-in user; otherwise redirects to /login and remembers where to return. */
export const ProtectedRoute = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  return <Outlet />;
};

/** Requires an admin user. Logged-in non-admins are sent home. */
export const AdminRoute = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isAdmin = useAppSelector(selectIsAdmin);
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  if (!isAdmin) return <Navigate to={ROUTES.home} replace />;
  return <Outlet />;
};

export type RedirectState = { from?: Location } | null;

/**
 * For login/register. Once the user is authenticated they are sent back to the page
 * that required login (saved by ProtectedRoute), or to the home page.
 */
export const GuestRoute = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();
  if (isAuthenticated) {
    const from = (location.state as RedirectState)?.from;
    return <Navigate to={from ? `${from.pathname}${from.search}` : ROUTES.home} replace />;
  }
  return <Outlet />;
};
