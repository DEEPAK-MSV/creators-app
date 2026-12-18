import { createContext, useContext, useState, type ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';

type Profile = { firstName: string; lastName: string; username: string; photo: string };
type Website = { color: string; font: string };
type Creator = {
  storageKey: string;
  profile: Profile | null;
  website: Website | null;
  configured: boolean;
  isUsernameTaken: (username: string) => boolean;
  saveProfile: (profile: Profile) => void;
  saveWebsite: (website: Website) => void;
  setConfigured: (value: boolean) => void;
};

const Context = createContext<Creator | null>(null);
const prefix = 'creators:v1:';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  function save(next: T) {
    localStorage.setItem(key, JSON.stringify(next));
    setValue(next);
  }
  return [value, save] as const;
}

export function CreatorProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const storageKey = prefix + encodeURIComponent(user!.id || user!.email);
  const profileKey = storageKey + ':profile';
  const [profile, saveProfile] = useSaved<Profile | null>(profileKey, null);
  const [website, saveWebsite] = useSaved<Website | null>(
    storageKey + ':website',
    null,
  );
  const [configured, setConfigured] = useSaved(storageKey + ':configured', false);

  function isUsernameTaken(username: string) {
    return Object.keys(localStorage).some(
      (key) =>
        key !== profileKey &&
        key.startsWith(prefix) &&
        key.endsWith(':profile') &&
        read<Profile | null>(key, null)?.username.toLowerCase() ===
          username.toLowerCase(),
    );
  }

  return (
    <Context.Provider
      value={{
        storageKey,
        profile,
        website,
        configured,
        saveProfile,
        saveWebsite,
        setConfigured,
        isUsernameTaken,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useCreator() {
  const value = useContext(Context);
  if (!value) throw new Error('Missing CreatorProvider');
  return value;
}
