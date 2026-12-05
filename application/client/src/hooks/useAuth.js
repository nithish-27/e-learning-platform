// Session state: { status: 'restoring' | 'authed' | 'anon' | 'offline', user, reason, ... }.
// Filled by features/auth/AuthProvider. Guards are UX only; the API decides access.
import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const homeFor = (role) => (role === 'admin' ? '/admin' : '/student');

// Only an internal path inside the user's own area is honoured (UX-03).
export function safeReturnPath(from, role) {
  const home = homeFor(role);
  return typeof from === 'string' && (from === home || from.startsWith(`${home}/`)) ? from : home;
}
