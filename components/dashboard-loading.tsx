"use client";

import LoadingComponent from "@/components/ui/loading";

export function DashboardLoading() {
  return (
    <div className="flex h-screen overflow-hidden bg-white">

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <LoadingComponent size="64" />
          <div className="mt-6 space-y-2">
            <p className="text-lg font-medium text-gray-900" style={{ fontFamily: "'Geist', sans-serif" }}>
              Loading your dashboard
            </p>
            <p className="text-sm text-gray-600" style={{ fontFamily: "'Geist', sans-serif" }}>
              Setting up your workspace and permissions...
            </p>
            <div className="mt-4 flex justify-center space-x-2">
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
