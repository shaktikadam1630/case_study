import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AuthUser } from '../types';
import { TOKEN_STORAGE_KEY } from '../api/client';
import { me as fetchMe } from '../api/auth';

type AuthState =
  | { status: 'loading'; user: null }
  | { status: 'authenticated'; user: AuthUser }
  | { status: 'unauthenticated'; user: null };

type AuthContextValue = {
  state: AuthState;
  setToken: (token: string) => void;
  clearToken: () => void;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null });

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setState({ status: 'unauthenticated', user: null });
      return;
    }
    try {
      const user = await fetchMe();
      setState({ status: 'authenticated', user });
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setState({ status: 'unauthenticated', user: null });
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const setToken = useCallback((token: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }, []);

  const clearToken = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setState({ status: 'unauthenticated', user: null });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      setToken,
      clearToken,
      refreshMe,
    }),
    [clearToken, refreshMe, setToken, state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

