import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { ProgramModel } from "@/models/Program";
import { requirePermissions } from "@/lib/permissions-server";
import { auth } from "@/lib/auth";
import z from "zod";

const ProgramSchema = z.object({
  programCode: z.string().min(1),
  programName: z.string().min(1),
  semester: z.string().min(1),
  section: z.string().min(1),
  department: z.string().min(1),
  studentCount: z.coerce.number().min(1),
});

export async function GET() {
  try {
    await requirePermissions(["programs.read"]);
    await dbConnect();

    const session = await auth();

    const programs = await ProgramModel.find({
      organisationId: session?.user?.organisationId,
    })
      .sort({ programCode: 1 });

    return NextResponse.json({
      success: true,
      msg: "Programs fetched successfully",
      data: programs,
    });
  } catch (error: any) {
    console.log(error)
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: 401 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermissions(["programs.create"]);
    await dbConnect();

    const session = await auth();
    const body = await req.json();

    const validated = ProgramSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, msg: validated.error.issues.map(e => e.message).join(", ") },
        { status: 400 }
      );
    }

    const exists = await ProgramModel.findOne({
      programCode: body.programCode.toUpperCase(),
      organisationId: session?.user?.organisationId,
    });

    if (exists) {
      return NextResponse.json(
        { success: false, msg: "Program code already exists" },
        { status: 400 }
      );
    }

    const program = await ProgramModel.create({
      ...body,
      programCode: body.programCode.toUpperCase(),
      organisationId: session?.user?.organisationId,
      documentCreatedBy: session?.user?.id,
    });

    console.log(program)

    return NextResponse.json(
      {
        success: true,
        data: program,
        msg: "Program created successfully",
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: 401 }
    );
  }
}
