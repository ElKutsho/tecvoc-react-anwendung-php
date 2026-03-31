import { createContext, useState, useEffect, type ReactNode } from 'react';
import type { User, AppLanguage, UserRole } from '../types';
import * as authApi from '../api/authApi';
import config from '../config';

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  language: AppLanguage;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ forcePasswordChange: boolean }>;
  loginAsGuest: () => void;
  logout: () => void;
  setLanguage: (lang: AppLanguage) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [language, setLanguageState] = useState<AppLanguage>(
    () => (localStorage.getItem(config.languageKey) as AppLanguage) || 'de'
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem(config.tokenKey);
    const savedUser = localStorage.getItem(config.userKey);
    if (savedToken && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setToken(savedToken);
        setUser(parsed);
        setRole(parsed.role?.role_name?.toLowerCase() as UserRole);
      } catch {
        localStorage.removeItem(config.tokenKey);
        localStorage.removeItem(config.userKey);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const res = await authApi.login(username, password);
    setToken(res.token);
    setUser(res.user);
    setRole(res.role.toLowerCase() as UserRole);
    localStorage.setItem(config.tokenKey, res.token);
    localStorage.setItem(config.userKey, JSON.stringify(res.user));
    return { forcePasswordChange: res.user.user_force_password_change };
  };

  const loginAsGuest = () => {
    setToken(null);
    setUser(null);
    setRole('guest');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setRole(null);
    localStorage.removeItem(config.tokenKey);
    localStorage.removeItem(config.userKey);
  };

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    localStorage.setItem(config.languageKey, lang);
  };

  return (
    <AuthContext.Provider value={{ user, token, role, language, isLoading, login, loginAsGuest, logout, setLanguage }}>
      {children}
    </AuthContext.Provider>
  );
}
