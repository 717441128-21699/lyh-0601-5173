import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  description?: string;
  duration?: number;
}

interface UIState {
  sidebarCollapsed: boolean;
  theme: ThemeMode;
  loading: boolean;
  loadingCount: number;
  notifications: Notification[];

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  startLoading: () => void;
  stopLoading: () => void;
  addNotification: (notification: Omit<Notification, 'id'>) => string;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

function generateId(): string {
  return `notif_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      theme: 'light',
      loading: false,
      loadingCount: 0,
      notifications: [],

      toggleSidebar: () => {
        set({ sidebarCollapsed: !get().sidebarCollapsed });
      },

      setSidebarCollapsed: (collapsed: boolean) => {
        set({ sidebarCollapsed: collapsed });
      },

      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: newTheme });
        document.documentElement.setAttribute('data-theme', newTheme);
      },

      setTheme: (theme: ThemeMode) => {
        set({ theme });
        document.documentElement.setAttribute('data-theme', theme);
      },

      startLoading: () => {
        const count = get().loadingCount + 1;
        set({
          loadingCount: count,
          loading: count > 0,
        });
      },

      stopLoading: () => {
        const count = Math.max(0, get().loadingCount - 1);
        set({
          loadingCount: count,
          loading: count > 0,
        });
      },

      addNotification: (notification) => {
        const id = generateId();
        const newNotification: Notification = {
          id,
          duration: 3000,
          ...notification,
        };
        set({
          notifications: [...get().notifications, newNotification],
        });

        if (newNotification.duration && newNotification.duration > 0) {
          setTimeout(() => {
            get().removeNotification(id);
          }, newNotification.duration);
        }

        return id;
      },

      removeNotification: (id) => {
        set({
          notifications: get().notifications.filter(n => n.id !== id),
        });
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },
    }),
    {
      name: 'hotel-revenue-ui-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
    }
  )
);
