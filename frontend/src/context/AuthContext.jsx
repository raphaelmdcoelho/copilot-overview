import { createContext, useContext, useMemo, useState } from 'react';
import {
  clearStoredAuth,
  getStoredAuth,
  login as loginRequest,
  register as registerRequest,
  setStoredAuth,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialAuth = getStoredAuth();
  const [user, setUser] = useState(initialAuth.user);
  const [token, setToken] = useState(initialAuth.token);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      async login(credentials) {
        const payload = await loginRequest(credentials);
        setStoredAuth(payload.token, payload.user);
        setToken(payload.token);
        setUser(payload.user);
        return payload.user;
      },
      async register(form) {
        const payload = await registerRequest(form);
        setStoredAuth(payload.token, payload.user);
        setToken(payload.token);
        setUser(payload.user);
        return payload.user;
      },
      logout() {
        clearStoredAuth();
        setToken(null);
        setUser(null);
      },
      syncUser(nextUser) {
        setUser(nextUser);
        if (token) {
          setStoredAuth(token, nextUser);
        }
      },
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
