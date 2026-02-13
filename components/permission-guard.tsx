"use client";

import { useAuthStore } from "@/lib/store/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface PermissionGuardProps {
    children: React.ReactNode;
    requiredPermissions: string[];
    fallback?: React.ReactNode;
    redirectTo?: string;
}

export function PermissionGuard({
    children,
    requiredPermissions,
    fallback = <div>Access Denied</div>,
    redirectTo,
}: PermissionGuardProps) {
    const { isAuthenticated, isLoading, hasPermissions } = useAuthStore();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) {
            return;
        }

        if (isAuthenticated && !hasPermissions(requiredPermissions) && redirectTo) {
            router.push(redirectTo);
        }
    }, [isLoading, isAuthenticated, requiredPermissions, redirectTo, router, hasPermissions]);

    // Show loading while auth is loading
    if (isLoading) {
        return <div>Loading...</div>;
    }

    // Check if user is authenticated
    if (!isAuthenticated) {
        return <>{fallback}</>;
    }

    // Check permissions
    if (!hasPermissions(requiredPermissions)) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}