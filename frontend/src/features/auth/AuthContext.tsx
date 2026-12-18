import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { auth } from '../../lib/firebase';
import { withLoading } from '../../lib/loading';
import { setAuthToken } from '../../lib/api';

type User = { id: string; name: string; email: string };

type AuthValue = {
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
};

const Context = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('creators_user');
    return saved ? (JSON.parse(saved) as User) : null;
  });

  const value = useMemo<AuthValue>(
    () => ({
      user,
      login: (token, next) => {
        setAuthToken(token);
        localStorage.setItem('creators_user', JSON.stringify(next));
        setUser(next);
      },
      logout: () => {
        if (auth && user?.id !== 'preview') {
          const session = auth;
          void withLoading(() => session.signOut()).catch(() => {
            console.warn('Could not close the Firebase session.');
          });
        }
        setAuthToken(null);
        localStorage.removeItem('creators_user');
        setUser(null);
      },
    }),
    [user],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
