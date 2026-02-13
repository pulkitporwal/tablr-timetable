"use client";

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useAuthStore } from '@/lib/store/auth-store';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { data: session, status } = useSession();
  const { setAuth, clearAuth, setLoading } = useAuthStore();

  useEffect(() => {
    if (status === 'loading') {
      setLoading(true);
      return;
    }

    if (session?.user) {
      // Transform NextAuth session to our store format
      const user = {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name || undefined,
        accountType: session.user.accountType,
        role: session.user.role,
        organisationId: session.user.organisationId,
      };

      // Fetch permissions from API
      fetchPermissions().then(permissions => {
        setAuth(user, permissions);
      }).catch(error => {
        console.error('Error fetching permissions:', error);
        // Still set auth without permissions if fetch fails
        setAuth(user, []);
      });
    } else {
      clearAuth();
    }
  }, [session, status, setAuth, clearAuth, setLoading]);

  return <>{children}</>;
}

async function fetchPermissions() {
  try {
    const response = await fetch('/api/auth/permissions');
    console.log(response)
    if (!response.ok) {
      throw new Error('Failed to fetch permissions');
    }
    const data = await response.json();
    return data.permissions || [];
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return [];
  }
}
