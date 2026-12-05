// UX only: the API checks the role on every request.
import { Navigate, Outlet, useLocation } from 'react-router';
import { homeFor, useAuth } from '../../hooks/useAuth.js';
import { SessionLoader } from '../errors/SessionLoader.jsx';

// Without a role, any logged-in user passes.
export function RequireRole({ role }) {
  const { status, user, reason } = useAuth();
  const { pathname, search } = useLocation();
  if (status === 'restoring' || status === 'offline') return <SessionLoader />;
  if (status === 'anon') {
    // After a deliberate logout, do not bring the next person back here.
    const from = reason === 'logout' ? undefined : pathname + search;
    return <Navigate to="/login" replace state={{ from, reason }} />;
  }
  if (role && user.role !== role) return <Navigate to="/403" replace />;
  return <Outlet />;
}

export function RootRedirect() {
  const { status, user } = useAuth();
  if (status === 'restoring' || status === 'offline') return <SessionLoader />;
  return <Navigate to={status === 'authed' ? homeFor(user.role) : '/login'} replace />;
}
