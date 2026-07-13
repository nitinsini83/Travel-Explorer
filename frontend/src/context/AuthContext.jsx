import React, { createContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

export const AuthContext = createContext();

/** Normalize Mongo `id` / `_id` so components can use either. */
export function normalizeUser(raw) {
  if (!raw) return null;
  const id = raw._id ?? raw.id;
  if (id == null) return null;
  const idStr = String(id);
  return { ...raw, _id: idStr, id: idStr };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await authAPI.getProfile();
          setUser(normalizeUser(response.data));
        } catch {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password });
    localStorage.setItem('token', response.data.token);
    setUser(normalizeUser(response.data.user));
  };

  const googleLogin = async (credential) => {
    const response = await authAPI.googleLogin(credential);
    localStorage.setItem('token', response.data.token);
    setUser(normalizeUser(response.data.user));
  };

  const register = async (username, email, password) => {
    const response = await authAPI.register({ username, email, password });
    localStorage.setItem('token', response.data.token);
    setUser(normalizeUser(response.data.user));
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, googleLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
