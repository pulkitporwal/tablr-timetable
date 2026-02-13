// types/next-auth.d.ts
import { DefaultSession } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

export type Permissions = {
  _id?: string;
  id?: string;
  name: string;
  resource: string;
  action: string;
  [key: string]: any;
};

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string;
      accountType: "user" | "organisation";
      role?: string;
      organisationId?: string;
      // Permissions removed - will be fetched separately and stored in Zustand
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    accountType: "user" | "organisation";
    role?: string;
    organisationId?: string;
    permissions?: Permissions[]; // Still available during auth flow
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id?: string;
    email?: string;
    name?: string;
    accountType?: "user" | "organisation";
    role?: string;
    organisationId?: string;
    // Permissions removed from JWT - will be fetched separately
  }
}