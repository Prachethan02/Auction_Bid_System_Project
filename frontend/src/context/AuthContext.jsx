import React, { createContext, useEffect, useState } from 'react';

export const AuthContext = createContext({
  token: null,
  user: null,
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('bidsmart_token'));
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

  const logout = React.useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
