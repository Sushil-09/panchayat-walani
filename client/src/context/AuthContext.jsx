import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient, apiRequest, setCsrfToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      // Treat 401 from initial /api/auth/me as "not logged in" without logging an error.
      const res = await apiClient.get('/auth/me', {
        validateStatus: (status) => status === 200 || status === 401,
      });
      if (res.status === 200 && res.data?.admin) {
        setAdmin(res.data.admin);
        if (res.data.csrfToken) setCsrfToken(res.data.csrfToken);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAdmin(data.admin);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setAdmin(null);
      setCsrfToken(null);
    }
  }, []);

  const changePassword = useCallback(async (payload) => {
    const data = await apiRequest('/auth/change-password', {
      method: 'POST',
      body: payload,
    });
    if (data.admin) setAdmin(data.admin);
    return data;
  }, []);

  const value = useMemo(
    () => ({
      admin,
      loading,
      isAuthenticated: Boolean(admin),
      login,
      logout,
      changePassword,
      checkSession,
    }),
    [admin, loading, login, logout, changePassword, checkSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
