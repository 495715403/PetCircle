import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { User, AuthResult } from '../models/types';
import { api, setToken } from '../api/client';

// Web-compatible storage
const storage = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return localStorage.getItem(key);
    const { default: SecureStore } = await import('expo-secure-store');
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string) {
    if (Platform.OS === 'web') { localStorage.setItem(key, value); return; }
    const { default: SecureStore } = await import('expo-secure-store');
    return SecureStore.setItemAsync(key, value);
  },
  async del(key: string) {
    if (Platform.OS === 'web') { localStorage.removeItem(key); return; }
    const { default: SecureStore } = await import('expo-secure-store');
    return SecureStore.deleteItemAsync(key);
  },
};

interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  isLoading: boolean;
  login: (result: AuthResult) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  isLoggedIn: false,
  user: null,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await storage.get('petcircle.token');
        if (token) {
          setToken(token);
          const u = await api.get<User>('/users/me');
          setUser(u);
          setIsLoggedIn(true);
        }
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const login = useCallback(async (result: AuthResult) => {
    await storage.set('petcircle.token', result.token);
    setToken(result.token);
    setUser(result.user);
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(async () => {
    await storage.del('petcircle.token');
    setToken(null);
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
