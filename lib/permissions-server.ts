import { auth } from "@/lib/auth";
import { Session } from "next-auth";
import dbConnect from "@/lib/db";
import { UserModel } from "@/models/User";
import { OrganisationModel } from "@/models/Organisation";
import "@/models/Permissions";

export async function checkPermissions(requiredPermissions: string[]): Promise<boolean> {
  const session = await auth();

  if (!session?.user?.id) {
    return false;
  }

  try {
    await dbConnect();

    // Fetch fresh permissions from database
    let userWithPermissions;

    if (session.user.accountType === 'organisation') {
      userWithPermissions = await OrganisationModel.findById(session.user.id)
        .populate('permissions')
    } else {
      userWithPermissions = await UserModel.findById(session.user.id)
        .populate('permissions')
    }

    if (!userWithPermissions) {
      return false;
    }

    const userPermissions = (userWithPermissions.permissions || []).map((p: any) => p.code);
    return requiredPermissions.every(perm => userPermissions.includes(perm));
  } catch (error) {
    console.error('Error checking permissions:', error);
    return false;
  }
}

export async function requirePermissions(
  requiredPermissions: string[],
  errormsg: string = "Forbidden: Insufficient permissions"
): Promise<Session> {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  try {
    await dbConnect();

    // Fetch fresh permissions from database
    let userWithPermissions;

    if (session.user.accountType === 'organisation') {
      userWithPermissions = await OrganisationModel.findById(session.user.id)
        .populate('permissions')
    } else {
      userWithPermissions = await UserModel.findById(session.user.id)
        .populate('permissions')
    }

    if (!userWithPermissions) {
      throw new Error("User not found");
    }

    const userPermissions = (userWithPermissions.permissions || []).map((p: any) => p.code);
    const hasPermission = requiredPermissions.every(perm => userPermissions.includes(perm));

    if (!hasPermission) {
      throw new Error(errormsg);
    }

    return session;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Error checking permissions");
  }
}

export async function getSession(): Promise<Session | null> {
  return await auth();
}

export async function getUserPermissions(userId: string, accountType: 'user' | 'organisation') {
  await dbConnect();

  let userWithPermissions;

  if (accountType === 'organisation') {
    userWithPermissions = await OrganisationModel.findById(userId)
      .populate('permissions')
      .lean();
  } else {
    userWithPermissions = await UserModel.findById(userId)
      .populate('permissions')
  }

  return userWithPermissions?.permissions || [];
}