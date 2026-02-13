import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { UserModel } from "@/models/User";
import { CourseModel } from "@/models/Course";
import { requirePermissions } from "@/lib/permissions-server";
import { auth } from "@/lib/auth";
import z from "zod";

const FacultySchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  dob: z.string().or(z.date()).optional(),
  profilePhoto: z.string().optional(),
  designation: z.string().optional(),
  role: z.enum(["faculty", "teacher", "hoi"]),
  organisationId: z.string().optional(),
  permissions: z.array(z.string()).optional(),
  courseIds: z.array(z.string().min(1)).optional(),
});

export async function GET() {
  try {
    await requirePermissions(["faculty.read"]);
    await dbConnect();
    const session = await auth();

    const faculty = await UserModel.find({
      role: { $in: ["faculty", "teacher", "hoi"] },
      organisationId: session?.user?.organisationId || null,
    })
      .populate("permissions")
      .populate("organisationId")
      .sort({ name: 1 });

    return NextResponse.json({
      success: true,
      msg: "Faculty fetched successfully",
      data: faculty,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.message.includes("Unauthorized") ? 401 : 403 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermissions(["faculty.create"]);
    await dbConnect();

    const session = await auth();
    const body = await req.json();

    const valid = FacultySchema.safeParse(body);
    if (!valid.success) {
      return NextResponse.json(
        { success: false, message: valid.error.issues.map(e => e.message).join(", ") },
        { status: 400 }
      );
    }

    const emailCheck = await UserModel.findOne({ email: body.email.toLowerCase() });
    if (emailCheck) {
      return NextResponse.json(
        { success: false, message: "Email already exists" },
        { status: 400 }
      );
    }

    const newUser = await UserModel.create({
      ...body,
      email: body.email.toLowerCase(),
      organisationId: session?.user?.organisationId,
    });

    if (Array.isArray(body.courseIds) && body.courseIds.length) {
      const uniqueCourseIds = Array.from(new Set(body.courseIds));
      const updateResult = await CourseModel.updateMany(
        {
          _id: { $in: uniqueCourseIds },
          organisationId: session?.user?.organisationId,
          faculty: { $size: 0 },
        },
        { $addToSet: { faculty: newUser._id } }
      );

      if (updateResult.modifiedCount) {
        await UserModel.updateOne(
          { _id: newUser._id },
          { $addToSet: { courses: { $each: uniqueCourseIds } } }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: newUser,
        msg: "Faculty member created successfully",
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.message.includes("Unauthorized") ? 401 : 400 }
    );
  }
}
