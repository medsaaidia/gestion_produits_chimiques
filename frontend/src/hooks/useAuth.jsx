import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('chimica_user') || 'null'); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('chimica_token'));

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('chimica_token', data.token);
    localStorage.setItem('chimica_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('chimica_token', data.token);
    localStorage.setItem('chimica_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('chimica_token');
    localStorage.removeItem('chimica_user');
    setToken(null);
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, token, login, register, logout, isAuth: !!token }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
