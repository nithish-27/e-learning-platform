// Login and register are for visitors. This also performs the redirect after logging in.
import { Navigate, Outlet, useLocation } from 'react-router';
import { safeReturnPath, useAuth } from '../../hooks/useAuth.js';
import { SessionLoader } from '../errors/SessionLoader.jsx';

export function RedirectIfAuthed() {
  const { status, user } = useAuth();
  const { state } = useLocation();
  if (status === 'restoring' || status === 'offline') return <SessionLoader />;
  if (status === 'authed') return <Navigate to={safeReturnPath(state?.from, user.role)} replace />;
  return <Outlet />;
}
