"use client";

import { useSession } from "next-auth/react";

export const usePermissions = () => {
  const { data: session } = useSession();

  const hasPermissions = (requiredPermissions: string[]): boolean => {
    if (!session?.user || !session.user.permissions) {
      return false;
    }

    const userPermissions = session.user.permissions.map(p => p.code);

    // console.log("userPermissions", userPermissions)
    return requiredPermissions.every(perm => userPermissions.includes(perm));
  };

  return { hasPermissions };
};