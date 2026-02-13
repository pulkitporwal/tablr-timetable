import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name?: string;
  accountType: 'user' | 'organisation';
  role?: string;
  organisationId?: string;
}

export interface Permission {
  _id: string;
  code: string;
  name: string;
  description?: string;
  module?: string;
}

interface AuthState {
  user: User | null;
  permissions: Permission[];
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, permissions: Permission[]) => void;
  clearAuth: () => void;
  setPermissions: (permissions: Permission[]) => void;
  setLoading: (loading: boolean) => void;
  hasPermission: (permissionCode: string) => boolean;
  hasPermissions: (permissionCodes: string[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      permissions: [],
      isAuthenticated: false,
      isLoading: true,

      setAuth: (user: User, permissions: Permission[]) => {
        set({
          user,
          permissions,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      clearAuth: () => {
        set({
          user: null,
          permissions: [],
          isAuthenticated: false,
          isLoading: false,
        });
      },

      setPermissions: (permissions: Permission[]) => {
        set({ permissions });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      hasPermission: (permissionCode: string) => {
        const { permissions } = get();
        return permissions.some(p => p.code === permissionCode);
      },

      hasPermissions: (permissionCodes: string[]) => {
        const { permissions } = get();
        const userPermissionCodes = permissions.map(p => p.code);
        return permissionCodes.every(code => userPermissionCodes.includes(code));
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        permissions: state.permissions,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
