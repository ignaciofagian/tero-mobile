import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { USE_MOCK } from '../../config';
import { storage } from '../../shared/storage';
import { configureAuthCallbacks, setTokens } from '../../shared/api/client';
import { authApi, type MeResponse } from './api';

const ACCESS_KEY = 'tero.accessToken';
const REFRESH_KEY = 'tero.refreshToken';

type Status = 'loading' | 'signedOut' | 'signedIn';

interface AuthValue {
  status: Status;
  user: MeResponse | null;
  /** En modo mock, un usuario de ejemplo sin pegar a la red. */
  mock: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<MeResponse | null>(null);

  const logout = useCallback(async () => {
    setTokens({ accessToken: null, refreshToken: null });
    await Promise.all([storage.del(ACCESS_KEY), storage.del(REFRESH_KEY)]);
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Persistir tokens renovados y cerrar sesión si el refresh falla.
  useEffect(() => {
    configureAuthCallbacks({
      onTokensRefreshed: (accessToken, refreshToken) => {
        void storage.set(ACCESS_KEY, accessToken);
        void storage.set(REFRESH_KEY, refreshToken);
      },
      onSessionExpired: () => void logout(),
    });
  }, [logout]);

  // Bootstrap: en modo mock no hay auth; con backend, restaurar sesión guardada.
  useEffect(() => {
    let active = true;
    (async () => {
      if (USE_MOCK) {
        if (active) setStatus('signedOut');
        return;
      }
      const [accessToken, refreshToken] = await Promise.all([storage.get(ACCESS_KEY), storage.get(REFRESH_KEY)]);
      if (accessToken && refreshToken) {
        setTokens({ accessToken, refreshToken });
        try {
          const me = await authApi.me();
          if (active) {
            setUser(me);
            setStatus('signedIn');
          }
        } catch {
          if (active) setStatus('signedOut');
        }
      } else if (active) {
        setStatus('signedOut');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (USE_MOCK) {
      setUser({ userId: 'mock', email, fullName: 'Perito demo', isPlatformAdmin: false });
      setStatus('signedIn');
      return;
    }
    const tokens = await authApi.login(email, password);
    setTokens({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
    await Promise.all([storage.set(ACCESS_KEY, tokens.accessToken), storage.set(REFRESH_KEY, tokens.refreshToken)]);
    const me = await authApi.me();
    setUser(me);
    setStatus('signedIn');
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ status, user, mock: USE_MOCK, login, logout }),
    [status, user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
