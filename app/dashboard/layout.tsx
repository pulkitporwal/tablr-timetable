import { DashboardWrapper } from "@/components/dashboard-wrapper";
import { AuthProvider } from "@/components/auth-provider";
import { auth } from "@/lib/auth";
import { SessionProvider } from "next-auth/react";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ 
  children 
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <SessionProvider session={session}>
      <AuthProvider>
        <DashboardWrapper>
          {children}
        </DashboardWrapper>
      </AuthProvider>
    </SessionProvider>
  );
}