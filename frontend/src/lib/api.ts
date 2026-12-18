import { withLoading } from './loading';

const BASE = import.meta.env.VITE_API_BASE_URL || '/api';
let authToken: string | null = localStorage.getItem('creators_token');

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) localStorage.setItem('creators_token', token);
  else localStorage.removeItem('creators_token');
}

export function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  return withLoading(() => request<T>(path, init));
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type'))
    headers.set('Content-Type', 'application/json');
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`);
  const response = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
