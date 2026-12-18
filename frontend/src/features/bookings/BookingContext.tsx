import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useCreator } from '../creator/CreatorContext';
import { loadAvailability } from '../availability/settings';
import { currentStatus, sampleBookings } from './model';
import type { Booking } from './types';

type BookingState = {
  bookings: Booking[];
  now: number;
  timezone: string;
  saveBookings: (next: Booking[]) => void;
};
const Context = createContext<BookingState | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const { storageKey, configured } = useCreator();
  const key = storageKey + ':bookings';
  const { pathname } = useLocation();
  const [now, setNow] = useState(Date.now);
  const [data, setData] = useState<Booking[]>(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  });
  const [timezone, setTimezone] = useState(() => loadAvailability(storageKey).timezone);

  useEffect(() => {
    setTimezone(loadAvailability(storageKey).timezone);
    setNow(Date.now());
  }, [pathname, storageKey]);

  useEffect(() => {
    if (configured && !localStorage.getItem(key)) {
      const initial = sampleBookings(Date.now());
      localStorage.setItem(key, JSON.stringify(initial));
      setData(initial);
    }
  }, [configured, key]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 10000);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', tick);
    };
  }, []);

  function saveBookings(next: Booking[]) {
    localStorage.setItem(key, JSON.stringify(next));
    setData(next);
  }

  const bookings = data
    .map((b) => ({ ...b, status: currentStatus(b, now) }))
    .sort((a, b) => a.startsAt - b.startsAt);
  return (
    <Context.Provider value={{ bookings, now, timezone, saveBookings }}>
      {children}
    </Context.Provider>
  );
}

export function useBookings() {
  const value = useContext(Context);
  if (!value) throw new Error('Missing BookingProvider');
  return value;
}
