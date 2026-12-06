import { Navigate, Outlet, useLocation, type Location } from 'react-router';
import { useAuth } from '../auth/useAuth';

export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

/** Login/sign-up: once signed in, go back to where the user was heading. */
export function GuestOnly() {
  const { user } = useAuth();
  const from = (useLocation().state as { from?: Location } | null)?.from?.pathname ?? '/';
  return user ? <Navigate to={from} replace /> : <Outlet />;
}