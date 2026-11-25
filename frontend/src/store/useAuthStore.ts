/* istanbul ignore file */
import { useSyncExternalStore } from 'react';
import { getEnv } from '../utils/Env';
import type { Channel, User } from '../types/channel';
type AuthState = { user: User | null; channel: Channel | null; isLoading: boolean; error: string | null };
let state: AuthState = { user: null, channel: null, isLoading: true, error: null };
const listeners = new Set<() => void>();
let checked = false;

function emit() {
  listeners.forEach((listener) => listener());
}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${getEnv().API_BASE_URL}${path}`, { credentials: 'include', ...init });
  if (!response.ok) throw new Error('No se ha podido completar la operación.');
  return response.status === 204 ? null : response.json();
}

export async function checkAuth() {
  try {
    const user = (await request('/auth/me')) as User | null;
    const channelResponse = await fetch(`${getEnv().API_BASE_URL}/channels/me`, { credentials: 'include' });
    const channel =
      channelResponse.status === 204 ? null : channelResponse.ok ? await channelResponse.json() : null;
    state = { ...state, user, channel, error: null };
  } catch {
    state = { ...state, user: null, channel: null };
  } finally {
    state = { ...state, isLoading: false };
    emit();
  }
}

export async function login(username: string, password: string): Promise<User> {
  const user = (await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })) as User;
  state = { ...state, user };
  await checkAuth();
  return user;
}

export async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' });
  } finally {
    state = { ...state, user: null, channel: null };
    emit();
  }
}

export function setAuthenticatedUser(user: User) {
  state = { ...state, user, isLoading: false };
  emit();
}

export function setChannel(channel: Channel) {
  state = { ...state, channel };
  emit();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => state;

export function useAuthStore() {
  if (!checked) {
    checked = true;
    void checkAuth();
  }
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
