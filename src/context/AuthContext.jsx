'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '@/lib/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const stored = getStoredToken();
    if (!stored) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest('/api/auth/me', { token: stored });
      setUser(data.user);
      setToken(stored);
    } catch {
      setStoredToken(null);
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
      token: null,
    });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}!`, { title: 'Signed in' });
    return data.user;
  }, [toast]);

  const register = useCallback(async ({ name, email, password, role, bio }) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { name, email, password, role, bio },
      token: null,
    });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success(`Account created! Welcome, ${data.user.name}.`, { title: 'Registered' });
    return data.user;
  }, [toast]);

  const loginWithGoogle = useCallback(
    async (credential, role = 'user') => {
      const data = await apiRequest('/api/auth/google', {
        method: 'POST',
        body: { credential, role },
        token: null,
      });
      setStoredToken(data.token);
      setToken(data.token);
      setUser(data.user);
      toast.success(`Signed in with Google as ${data.user.name}!`, { title: 'Google Sign-In' });
      return data.user;
    },
    [toast]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // still clear client session
    }
    setStoredToken(null);
    setToken(null);
    setUser(null);
    toast.info('You have been logged out.', { title: 'Signed out' });
  }, [toast]);

  const refreshUser = useCallback(async () => {
    await loadSession();
  }, [loadSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isSuperuser: user?.role === 'superuser' || user?.role === 'admin',
        login,
        register,
        loginWithGoogle,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
