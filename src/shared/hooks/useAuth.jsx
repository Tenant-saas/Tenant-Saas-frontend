import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AUTH_SESSION_KEY, clearAuthStorage, setAuthToken, setCsrfToken } from '../../api/axios.js';

const SESSION_KEY = AUTH_SESSION_KEY;
export const SUPER_ADMIN_HOME = '/super-admin/platform-dashboard/overview';
export const BUSINESS_ADMIN_HOME = '/business-admin/business-dashboard/overview';
export const LOGIN_HOME = SUPER_ADMIN_HOME;

const AuthContext = createContext(null);

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function homeForSession(session) {
  return session?.platformAdmin === false ? BUSINESS_ADMIN_HOME : SUPER_ADMIN_HOME;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = useCallback(({ email, name, role, token, csrfToken, user, platformAdmin } = {}) => {
    const isPlatformAdmin = platformAdmin ?? user?.platformAdmin ?? true;
    const next = {
      id: user?.id,
      email: user?.email || email,
      name: user?.name || name || 'Platform Admin',
      role: role || (isPlatformAdmin ? 'Platform owner' : 'Business admin'),
      status: user?.status,
      mfaEnabled: Boolean(user?.mfaEnabled),
      platformAdmin: Boolean(isPlatformAdmin),
    };
    if (token) setAuthToken(token);
    if (csrfToken) setCsrfToken(csrfToken);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    clearAuthStorage();
    setSession(null);
  }, []);

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
