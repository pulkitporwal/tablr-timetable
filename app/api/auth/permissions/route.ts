import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { UserModel } from '@/models/User';
import { OrganisationModel } from '@/models/Organisation';
import '@/models/Permissions';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    let userWithPermissions;
    console.log(session)

    if (session.user.accountType === 'organisation') {
      userWithPermissions = await OrganisationModel.findById(session.user.id)
        .populate('permissions')
        .lean();
    } else {
      userWithPermissions = await UserModel.findById(session.user.id)
        .populate('permissions')
        .lean();
    }

    if (!userWithPermissions) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const permissions = (userWithPermissions as any).permissions || [];

    return NextResponse.json({ permissions });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
