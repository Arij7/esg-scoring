import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

function readUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  // Change à chaque modification du logo pour forcer le rechargement de l'image.
  const [logoRev, setLogoRev] = useState(0);

  /** data = réponse du backend : { token, user } */
  const login = useCallback((data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  /** Recharge les infos de l'utilisateur (profil complet ? logo ? nom de l'entreprise). */
  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me');
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    setLogoRev((v) => v + 1);
    return data;
  }, []);

  const value = useMemo(
    () => ({ user, login, logout, refreshUser, logoRev }),
    [user, login, logout, refreshUser, logoRev]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
