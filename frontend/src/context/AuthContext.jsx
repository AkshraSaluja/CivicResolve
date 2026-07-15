import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockUsers } from '../lib/mockData';

const STORAGE_KEY = 'civicresolve_mock_user';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // Corrupted or inaccessible localStorage — treat as logged out.
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  function login(email, password) {
    return new Promise((resolve, reject) => {
      const match = mockUsers.find(
        (u) => u.email.toLowerCase() === String(email).toLowerCase()
      );

      if (!match) {
        reject(new Error('Invalid email or password'));
        return;
      }

      setUser(match);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(match));
      resolve(match);
    });
  }

  function register(fullName, email, password, phone) {
    return new Promise((resolve) => {
      const newUser = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        full_name: fullName,
        email,
        role: 'citizen',
        phone,
      };

      setUser(newUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
      resolve(newUser);
    });
  }

  function logout() {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  const value = { user, loading, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}