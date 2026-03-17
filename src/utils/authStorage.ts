import type { StoredSession } from '../types/auth';

const STORAGE_KEY = 'aiti-guru-session';

const readStorage = (storage: Storage): StoredSession | null => {
  const rawValue = storage.getItem(STORAGE_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as StoredSession;
  } catch {
    storage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const loadSession = (): StoredSession | null =>
  readStorage(localStorage) ?? readStorage(sessionStorage);

export const saveSession = (session: StoredSession, persistent: boolean): void => {
  const targetStorage = persistent ? localStorage : sessionStorage;
  const backupStorage = persistent ? sessionStorage : localStorage;

  backupStorage.removeItem(STORAGE_KEY);
  targetStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

export const clearSession = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
};
