import React, { createContext, useEffect, useState } from 'react';
import { login as loginApi, register as registerApi } from '../api/auth';

export const AuthContext = createContext({
  token: null,
  user: null,
  isAuthenticated: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('bidsmart_token'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('bidsmart_refresh_token'));
  const [user, setUser] = useState(() => localStorage.getItem('bidsmart_user'));

  useEffect(() => {
    if (token) {
      localStorage.setItem('bidsmart_token', token);
    } else {
      localStorage.removeItem('bidsmart_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('bidsmart_user', user);
    } else {
      localStorage.removeItem('bidsmart_user');
    }
  }, [user]);

  useEffect(() => {
    if (refreshToken) {
      localStorage.setItem('bidsmart_refresh_token', refreshToken);
    } else {
      localStorage.removeItem('bidsmart_refresh_token');
    }
  }, [refreshToken]);

  const logout = React.useCallback(() => {
    setToken(null);
    setRefreshToken(null);
    setUser(null);
  }, []);

  const login = async (username, password) => {
    const response = await loginApi(username, password);
    setToken(response.token);
    setRefreshToken(response.refreshToken);
    setUser(username);
    return response;
  };

  const register = async (username, password) => {
    const response = await registerApi(username, password);
    setToken(response.token);
    setRefreshToken(response.refreshToken);
    setUser(username);
    return response;
  };

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
