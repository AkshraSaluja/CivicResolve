import React, { createContext, useContext, useState, useEffect } from 'react';
import { getToken, setToken, clearToken } from '../utils/tokenStorage';
import { registerUser, loginUser, fetchCurrentUser } from '../services/authService';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = getToken();
      if (token) {
        try {
          const data = await fetchCurrentUser();
          setUser(data.user);
        } catch (error) {
          // Token is likely invalid or expired
          clearToken();
          setUser(null);
        }
      }
      setLoading(false);
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await loginUser({ email, password });
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (error) {
      // Propagate the error so the UI catch block can handle it
      throw error;
    }
  };

  const register = async (fullName, email, password, phone, role = 'citizen', department = null) => {
    try {
      const data = await registerUser({
        full_name: fullName,
        email,
        password,
        phone,
        role,
        department,
      });
      if (data.token) {
        setToken(data.token);
        setUser(data.user);
      }
      return data;
    } catch (error) {
      // Propagate the error so the UI catch block can handle it
      throw error;
    }
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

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