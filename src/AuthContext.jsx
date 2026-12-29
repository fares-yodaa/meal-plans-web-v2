import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (localStorage.getItem('token')) {
        try {
          const data = await api('/api/auth/me');
          setUser(data.user);
        } catch {
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    }

    loadUser();
  }, []);

  function saveSession(data) {
    localStorage.setItem('token', data.token);
    setUser(data.user);
  }

  async function login(email, password) {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    saveSession(data);
  }

  async function register(account) {
    const data = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(account)
    });
    saveSession(data);
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  async function updateAccount(changes) {
    const data = await api('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(changes)
    });
    setUser(data.user);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
