import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { CourseModel } from "@/models/Course";
import { requirePermissions } from "@/lib/permissions-server";
import z from "zod";
import { ProgramModel } from "@/models/Program";
import { UserModel } from "@/models/User";
import { auth } from "@/lib/auth";

interface Params {
  params: Promise<{ id: string }>; // Updated: params is a Promise
}

const CourseSchemaOptional = z.object({
  courseCode: z.string().min(1).optional(),
  courseName: z.string().min(1).optional(),
  programs: z.array(z.string().min(1)).min(1).optional(),
  classesType: z.enum(["lecture", "tutorial", "lab"]).optional(),
  credits: z.coerce.number().min(1).optional(),
  classesCount: z.coerce.number().min(1).optional(),
  faculty: z.array(z.string().min(1)).optional(),
});

export async function GET(req: Request, { params }: Params) {
  try {
    await requirePermissions(["courses.read"]);
    await dbConnect();
    const session = await auth();
    const { id } = await params; // Await params first

    const course = await CourseModel.findOne({
      _id: id,
      documentCreatedBy: session?.user?.id,
    })
      .populate("programs")
      .populate("faculty", "name email designation role")
      .populate("documentCreatedBy");

      console.log(course)

    if (!course)
      return NextResponse.json(
        { success: false, msg: "Course not found" },
        { status: 404 }
      );

    return NextResponse.json({ success: true, data: course, msg: "Course Fetched Successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 403 }
    );
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    await requirePermissions(["courses.update"]);
    await dbConnect();
    const session = await auth();
    const { id } = await params; // Await params first

    const body = await req.json();
    const parsed = CourseSchemaOptional.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, msg: parsed.error.issues.map((e) => e.message).join(", ") },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, any> = { ...parsed.data };

    if (parsed.data.courseCode) {
      updatePayload.courseCode = parsed.data.courseCode.toUpperCase();
    }

    if (parsed.data.programs) {
      const programIds = Array.from(new Set(parsed.data.programs));
      const programs = await ProgramModel.find({
        _id: { $in: programIds },
        documentCreatedBy: session?.user?.id,
      });

      const foundIds = new Set(programs.map(program => program._id.toString()));
      const missing = programIds.filter(id => !foundIds.has(id));

      if (missing.length) {
        return NextResponse.json(
          { success: false, msg: `Some programs were not found: ${missing.join(", ")}` },
          { status: 404 }
        );
      }

      const programMap = new Map(programs.map(program => [program._id.toString(), program]));
      updatePayload.programs = programIds;
      updatePayload.programCodes = programIds
        .map(id => programMap.get(id)?.programCode?.toUpperCase())
        .filter((code): code is string => Boolean(code));
    }

    if (parsed.data.faculty) {
      const facultyIds = Array.from(new Set(parsed.data.faculty));
      const facultyDocs = await UserModel.find({
        _id: { $in: facultyIds },
        organisationId: session?.user?.organisationId,
        role: { $in: ["faculty", "teacher", "hoi"] }
      }).select("_id");

      const found = new Set(facultyDocs.map(doc => doc._id.toString()));
      const missingFaculty = facultyIds.filter(id => !found.has(id));

      if (missingFaculty.length) {
        return NextResponse.json(
          { success: false, msg: `Some faculty were not found: ${missingFaculty.join(", ")}` },
          { status: 404 }
        );
      }

      updatePayload.faculty = facultyIds;
    }

    const updated = await CourseModel.findOneAndUpdate(
      { _id: id, documentCreatedBy: session?.user?.id },
      updatePayload,
      { new: true, runValidators: true }
    );

    if (!updated)
      return NextResponse.json(
        { success: false, msg: "Course not found" },
        { status: 404 }
      );

    return NextResponse.json({ success: true, data: updated, msg: "Course Updated Successfuly" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 400 }
    );
  }
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    await requirePermissions(["courses.delete"]);
    await dbConnect();
    const session = await auth();
    const { id } = await params; // Await params first

    const deleted = await CourseModel.findOneAndDelete({
      _id: id,
      documentCreatedBy: session?.user?.id,
    });

    if (!deleted)
      return NextResponse.json(
        { success: false, msg: "Course not found" },
        { status: 404 }
      );

    return NextResponse.json({ success: true, msg: "Course deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 403 }
    );
  }
}
