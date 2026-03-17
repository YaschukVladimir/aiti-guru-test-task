import { createContext } from 'react';
import type { StoredSession } from '../types/auth';

export type AuthContextValue = {
  isAuthenticated: boolean;
  session: StoredSession | null;
  login: (session: StoredSession, persistent: boolean) => void;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
