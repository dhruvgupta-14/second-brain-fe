import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useMemo } from 'react';
import { api, ApiError, setCsrfToken } from '@/api/client';

const AuthContext = createContext(null);

/**
 * Asks the server "am I signed in?" once on load (GET /auth/me).
 * A 401 means no → the login screen. Any later 401 (session expired) flips back automatically
 * through the query client's error handler.
 */
export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const me = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        const data = await api('/auth/me');
        setCsrfToken(data.csrfToken);
        return data;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: 2,
  });

  const login = useCallback(
    async (password) => {
      const data = await api('/auth/login', { method: 'POST', body: { password } });
      setCsrfToken(data.csrfToken);
      qc.setQueryData(['auth', 'me'], data);
    },
    [qc],
  );

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      setCsrfToken(null);
      qc.removeQueries({ queryKey: ['data'] });
      qc.setQueryData(['auth', 'me'], null);
    }
  }, [qc]);

  const value = useMemo(
    () => ({
      status: me.isPending ? 'loading' : me.isError ? 'error' : me.data ? 'in' : 'out',
      error: me.error,
      retry: me.refetch,
      login,
      logout,
    }),
    [me.isPending, me.isError, me.data, me.error, me.refetch, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
