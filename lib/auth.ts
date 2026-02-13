// lib/auth.ts
import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "./db";
import { UserModel } from "@/models/User";
import { OrganisationModel } from "@/models/Organisation";
import "@/models/Permissions";

// Types
interface DBUser {
  _id: any;
  email: string;
  name?: string;
  password: string;
  role?: string;
  organisationId?: string;
  organisationStatus?: string;
  permissions?: any[];
  toObject: () => any;
}

interface DBOrganisation {
  _id: any;
  email: string;
  name?: string;
  password: string;
  role?: string;
  permissions?: any[];
  toObject: () => any;
}

export const authConfig: NextAuthConfig = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        await dbConnect();

        const email = (credentials.email as string).toLowerCase();

        // USER LOGIN
        const user = await UserModel.findOne({ email }).populate("permissions").lean() as DBUser | null;

        if (user) {
          const isValid = await bcrypt.compare(
            credentials.password as string,
            user.password
          );
          
          if (!isValid) {
            throw new Error("Invalid email or password");
          }

          if (user.organisationStatus === "suspended") {
            throw new Error("Your account has been suspended. Contact support.");
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name || null,
            accountType: "user",
            role: user.role,
            organisationId: user.organisationId,
            permissions: user.permissions || [],
          };
        }

        // ORGANISATION LOGIN
        const org = await OrganisationModel.findOne({ email }).populate("permissions").lean() as DBOrganisation | null;

        if (org) {
          const isValid = await bcrypt.compare(
            credentials.password as string,
            org.password
          );
          
          if (!isValid) {
            throw new Error("Invalid email or password");
          }

          return {
            id: org._id.toString(),
            email: org.email,
            name: org.name || null,
            accountType: "organisation",
            role: org.role,
            organisationId: org._id.toString(),
            permissions: org.permissions || [],
          };
        }

        throw new Error("Invalid email or password");
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        // Only store essential info in JWT token
        token.id = user.id;
        token.email = user.email;
        token.name = user.name as string;
        token.accountType = user.accountType;
        token.role = user.role;
        token.organisationId = user.organisationId;
        // Remove permissions from token - will be fetched from backend on each request
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string | undefined;
        session.user.accountType = token.accountType as "user" | "organisation";
        session.user.role = token.role as string | undefined;
        session.user.organisationId = token.organisationId as string | undefined;
        // Permissions will be fetched separately and stored in Zustand
      }

      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.AUTH_SECRET,
};

export const { handlers, signIn, signOut, auth } = NextAuth(authConfig);