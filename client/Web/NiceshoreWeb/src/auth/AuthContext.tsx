import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, setSessionExpiredHandler, tokenStore } from '../api/client';
import type { AuthResponse, User } from '../api/types';
import { AuthContext, type SignUpInput } from './context';

const USER_KEY = 'niceshore.user';

function readUser(): User | null {
  if (!tokenStore.hasSession()) return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(readUser);

  const signOut = useCallback(() => {
    // No logout endpoint yet: the refresh token stays valid on the server until it expires.
    tokenStore.clear();
    localStorage.removeItem(USER_KEY);
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  useEffect(() => setSessionExpiredHandler(signOut), [signOut]);

  const finish = (r: AuthResponse) => {
    if (!r.access_token) return false;
    tokenStore.set(r);
    localStorage.setItem(USER_KEY, JSON.stringify(r.user));
    setUser(r.user);
    return true;
  };

  const signIn = async (email: string, password: string) => {
    const r = await api<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }, false);
    finish(r);
  };

  const signUp = async (input: SignUpInput) =>
    finish(await api<AuthResponse>('/auth/signup', { method: 'POST', body: JSON.stringify(input) }, false));

  return <AuthContext.Provider value={{ user, signIn, signUp, signOut }}>{children}</AuthContext.Provider>;
}