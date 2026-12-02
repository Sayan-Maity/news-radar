import { create } from 'zustand';
import { ENV } from '@/core/config/env';
import { getCookie, setCookie, deleteCookie } from '@/shared/utils/cookie';
import { syncSentryUser } from '@/core/monitoring/sentry';
import type { User } from '@/shared/types';

export interface UserProfile extends User {
  bio?: string;
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user?: UserProfile) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'role' | 'bio'>>) => void;
  syncFromStorage: () => void;
  logout: () => void;
}

const encodeUtf8Base64 = (value: string): string => {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
};

const decodeUtf8Base64 = (base64: string): string => {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

const buildTokenFromUser = (user: UserProfile): string => {
  const header = encodeUtf8Base64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = encodeUtf8Base64(
    JSON.stringify({
      sub: user.id || 'usr_editor_01',
      email: user.email,
      name: user.name,
      role: user.role,
      bio: user.bio || '',
      iat: Math.floor(Date.now() / 1000),
    })
  );
  return `${header}.${payload}.newsradar_demo_sig`;
};

const parseJwtUser = (token: string | null): UserProfile | null => {
  if (!token) return null;
  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return null;
    const json = decodeUtf8Base64(payloadBase64);
    const parsed = JSON.parse(json);
    return {
      id: parsed.sub,
      email: parsed.email,
      name: parsed.name,
      role: parsed.role,
      bio: parsed.bio,
    };
  } catch {
    return null;
  }
};

const initialToken = getCookie(ENV.TOKEN_KEY);

export const useAuthStore = create<AuthState>((set, get) => ({
  token: initialToken,
  user: parseJwtUser(initialToken),
  isAuthenticated: Boolean(initialToken),

  setAuth: (token, user) => {
    setCookie(ENV.TOKEN_KEY, token, 1);
    const resolvedUser = user || parseJwtUser(token);
    syncSentryUser(resolvedUser);
    set({ token, user: resolvedUser, isAuthenticated: true });
  },

  updateProfile: (patch) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updatedUser: UserProfile = {
      ...currentUser,
      ...patch,
    };
    const nextToken = buildTokenFromUser(updatedUser);
    setCookie(ENV.TOKEN_KEY, nextToken, 1);
    syncSentryUser(updatedUser);
    set({ token: nextToken, user: updatedUser });
  },

  syncFromStorage: () => {
    const cookieToken = getCookie(ENV.TOKEN_KEY);
    if (!cookieToken) {
      syncSentryUser(null);
      set({ token: null, user: null, isAuthenticated: false });
      return;
    }
    const parsed = parseJwtUser(cookieToken);
    syncSentryUser(parsed);
    set({ token: cookieToken, user: parsed, isAuthenticated: Boolean(parsed) });
  },

  logout: () => {
    deleteCookie(ENV.TOKEN_KEY);
    syncSentryUser(null);
    set({ token: null, user: null, isAuthenticated: false });
  },
}));
