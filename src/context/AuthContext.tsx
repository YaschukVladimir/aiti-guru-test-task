import {
  useState,
  type PropsWithChildren,
} from 'react';
import type { StoredSession } from '../types/auth';
import { AuthContext } from './authContext';
import { clearSession, loadSession, saveSession } from '../utils/authStorage';

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [session, setSession] = useState<StoredSession | null>(() => loadSession());

  const login = (nextSession: StoredSession, persistent: boolean) => {
    saveSession(nextSession, persistent);
    setSession(nextSession);
  };

  const logout = () => {
    clearSession();
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(session?.accessToken),
        session,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
