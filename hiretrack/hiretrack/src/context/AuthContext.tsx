import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AuthUser } from '../api/auth';
import api from '../api/client';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (user: AuthUser) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null, loading: true,
  signIn: () => {}, signOut: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('ht_user');
    if (stored) {
      try {
        const parsed: AuthUser = JSON.parse(stored);
        // Attach token to all requests
        api.defaults.headers.common['Authorization'] = `Bearer ${parsed.token}`;
        setUser(parsed);
      } catch { localStorage.removeItem('ht_user'); }
    }
    setLoading(false);
  }, []);

  const signIn = (u: AuthUser) => {
    localStorage.setItem('ht_user', JSON.stringify(u));
    api.defaults.headers.common['Authorization'] = `Bearer ${u.token}`;
    setUser(u);
  };

  const signOut = () => {
    localStorage.removeItem('ht_user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
