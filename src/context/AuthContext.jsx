import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest('/auth/me', { signal: controller.signal })
      .then(({ user: account }) => { if (!controller.signal.aborted) setUser(account); })
      .catch(() => { if (!controller.signal.aborted) setUser(null); })
      .finally(() => { if (!controller.signal.aborted) setReady(true); });
    return () => controller.abort();
  }, []);

  const login = useCallback(async (values) => {
    const { user: account } = await apiRequest('/auth/login', { method: 'POST', body: values });
    setUser(account);
    return account;
  }, []);

  const register = useCallback(async (values) => {
    const { user: account } = await apiRequest('/auth/register', { method: 'POST', body: values });
    setUser(account);
    return account;
  }, []);

  const logout = useCallback(async () => {
    await apiRequest('/auth/logout', { method: 'POST', body: {} });
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (values) => {
    const { user: account } = await apiRequest('/auth/me', { method: 'PATCH', body: values });
    setUser(account);
  }, []);

  const changePassword = useCallback((values) => apiRequest('/auth/password', { method: 'PATCH', body: values }), []);

  return <AuthContext.Provider value={{ user, ready, login, register, logout, updateProfile, changePassword }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}