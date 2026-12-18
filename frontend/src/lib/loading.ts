import { useSyncExternalStore } from 'react';

let pending = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isLoading() {
  return pending > 0;
}

export function useLoading() {
  return useSyncExternalStore(subscribe, isLoading);
}

export async function withLoading<T>(operation: () => Promise<T>): Promise<T> {
  pending++;
  if (pending === 1) listeners.forEach((notify) => notify());
  try {
    return await operation();
  } finally {
    pending--;
    if (pending === 0) listeners.forEach((notify) => notify());
  }
}
