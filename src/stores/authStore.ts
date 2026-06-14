import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, LoginResponse, UserRole } from '@/types';
import { setToken, removeToken } from '@/services/request';
import { authApi } from '@/services/auth';
import { hasAnyPermission } from '@/utils/permission';

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: LoginResponse) => void;
  logout: () => Promise<void>;
  fetchCurrentUser: () => Promise<User | null>;
  setUser: (user: User | null) => void;
  clearAuth: () => void;
  hasPermission: (allowedRoles: UserRole[]) => boolean;
}

const VALID_ROLES: UserRole[] = ['reception', 'revenue', 'finance', 'general'];

function isValidAuthState(state: Partial<AuthState>): boolean {
  if (!state.token || !state.user || !state.isAuthenticated) return false;
  if (typeof state.user !== 'object') return false;
  if (!('role' in state.user)) return false;
  return VALID_ROLES.includes((state.user as User).role);
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: (data: LoginResponse) => {
        setToken(data.token);
        set({
          token: data.token,
          user: data.user,
          isAuthenticated: true,
        });
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await authApi.logout();
        } catch {
          // ignore logout api error
        } finally {
          get().clearAuth();
          set({ isLoading: false });
        }
      },

      fetchCurrentUser: async () => {
        if (!get().token) return null;
        set({ isLoading: true });
        try {
          const user = await authApi.getCurrentUser();
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
          return user;
        } catch {
          get().clearAuth();
          set({ isLoading: false });
          return null;
        }
      },

      setUser: (user: User | null) => {
        set({ user });
      },

      clearAuth: () => {
        removeToken();
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },

      hasPermission: (allowedRoles: UserRole[]) => {
        const user = get().user;
        if (!user) return false;
        return allowedRoles.includes(user.role);
      },
    }),
    {
      name: 'hotel-revenue-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && !isValidAuthState(state)) {
          state.token = null;
          state.user = null;
          state.isAuthenticated = false;
          removeToken();
        }
      },
    }
  )
);

export { hasAnyPermission };
