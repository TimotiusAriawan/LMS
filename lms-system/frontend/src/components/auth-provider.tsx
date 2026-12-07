'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, ApiError, post } from '@/lib/api';
import type { User } from '@/lib/types';
import type { ReactNode } from 'react';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  error: string;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setError('');
    try {
      const data = await api<{ user: User }>('/auth/me');
      setUser(data.user);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setUser(null);
      else setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const logout = async () => {
    await post('/auth/logout');
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, loading, error, setUser, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider missing');
  return context;
}
