"use client";

import { useAuthStore } from "@/lib/store/auth-store";

export const useAuthPermissions = () => {
  const { 
    user, 
    permissions, 
    isAuthenticated, 
    isLoading, 
    hasPermission, 
    hasPermissions 
  } = useAuthStore();

  return {
    user,
    permissions,
    isAuthenticated,
    isLoading,
    hasPermission,
    hasPermissions,
  };
};
