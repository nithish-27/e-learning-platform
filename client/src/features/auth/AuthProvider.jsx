// Restores the session at start, and ends it on logout or a refused refresh.
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../hooks/useAuth.js';
import { refreshSession, setAccessToken, setSessionLostHandler } from '../../lib/apiClient.js';
import * as api from './api.js';

const anonymous = (reason) => ({ status: 'anon', user: null, reason });

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState({ status: 'restoring', user: null });

  const restore = useCallback(
    () =>
      refreshSession().then(
        ({ user }) => setState({ status: 'authed', user }),
        // A network failure or a rate limit is not a refusal: offer Retry (UX-12).
        (error) =>
          setState(
            error.status === 401 || error.status === 403
              ? anonymous()
              : { status: 'offline', user: null, limited: error.status === 429 },
          ),
      ),
    [],
  );

  useEffect(() => {
    setSessionLostHandler(() => {
      queryClient.clear();
      setState(anonymous('ended'));
    });
    restore();
  }, [queryClient, restore]);

  const value = useMemo(
    () => ({
      ...state,
      retry: () => {
        setState({ status: 'restoring', user: null });
        restore();
      },
      login: async (credentials) => {
        const { data } = await api.login(credentials);
        setAccessToken(data.accessToken);
        setState({ status: 'authed', user: data.user });
      },
      // Throws when the request fails: the cookie is still valid, so stay logged in (UX-05).
      logout: async () => {
        await api.logout();
        setAccessToken(null);
        queryClient.clear();
        setState(anonymous('logout'));
      },
    }),
    [state, restore, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
