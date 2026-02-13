"use client";

import { useAuthStore } from "@/lib/store/auth-store";
import { Sidebar } from "@/components/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { DashboardLoading } from "@/components/dashboard-loading";

interface DashboardWrapperProps {
  children: React.ReactNode;
}

export function DashboardWrapper({ children }: DashboardWrapperProps) {
  const { isLoading, isAuthenticated } = useAuthStore();

  // Show comprehensive loading screen while permissions are being fetched
  if (isLoading || !isAuthenticated) {
    return <DashboardLoading />;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Toaster position="bottom-right" />
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto p-4 sm:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
