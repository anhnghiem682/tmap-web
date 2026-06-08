import { create } from 'zustand';
import type { UserInfo, Permission } from '../types/auth';

/**
 * Auth store — lưu access token trong memory (KHÔNG localStorage, tránh XSS).
 * Refresh token được backend set qua httpOnly cookie.
 * Source: roadmap/04-cross-cutting.md section 1.3
 */

interface AuthState {
  accessToken: string | null;
  user: UserInfo | null;
  isAuthenticated: boolean;
  isInitializing: boolean;

  setAuth: (token: string, user: UserInfo) => void;
  clearAuth: () => void;
  updateToken: (token: string) => void;
  hasPermission: (permission: Permission) => boolean;
  setInitializing: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  isAuthenticated: false,
  isInitializing: true,

  setAuth: (token, user) =>
    set({ accessToken: token, user, isAuthenticated: true }),

  clearAuth: () =>
    set({ accessToken: null, user: null, isAuthenticated: false }),

  updateToken: (token) =>
    set({ accessToken: token }),

  hasPermission: (permission) => {
    const { user } = get();
    if (!user) return false;
    return user.permissions.includes(permission);
  },
  setInitializing: (v) => set({ isInitializing: v }),
}));
