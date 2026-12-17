import { Navigate, Outlet, useLocation, type Location } from 'react-router';
import { useIsAdmin } from '../api/admin';
import { useAuth } from '../auth/useAuth';

export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

/** Admin pages. Everyone else is sent home; the server refuses their changes anyway. */
export function RequireAdmin() {
  const { data: isAdmin, isPending, error, refetch } = useIsAdmin();

  if (isPending) {
    return (
      <main aria-busy="true" className="mx-auto max-w-[1040px] px-6 pt-12 pb-24">
        <p className="m-0">Checking your access…</p>
      </main>
    );
  }
  if (error) {
    return (
      <main className="mx-auto max-w-[1040px] px-6 pt-12 pb-24">
        <div role="alert" className="flex flex-wrap items-center gap-4 rounded-3xl bg-sand p-8">
          <p className="m-0">{error.message}</p>
          <button type="button" onClick={() => refetch()} className="font-semibold text-sea hover:text-ocean">
            Try again
          </button>
        </div>
      </main>
    );
  }
  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}

/** Login/sign-up: once signed in, go back to where the user was heading. */
export function GuestOnly() {
  const { user } = useAuth();
  const from = (useLocation().state as { from?: Location } | null)?.from?.pathname ?? '/';
  return user ? <Navigate to={from} replace /> : <Outlet />;
}