"use client";

import { useCallback } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';

export const useRefreshPermissions = () => {
  const { setPermissions, user } = useAuthStore();

  const refreshPermissions = useCallback(async () => {
    if (!user) return;

    try {
      const response = await fetch('/api/auth/permissions');
      if (!response.ok) {
        throw new Error('Failed to refresh permissions');
      }
      const data = await response.json();
      setPermissions(data.permissions || []);
    } catch (error) {
      console.error('Error refreshing permissions:', error);
    }
  }, [user, setPermissions]);

  return { refreshPermissions };
};
