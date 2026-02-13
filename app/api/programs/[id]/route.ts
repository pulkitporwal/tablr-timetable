import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { ProgramModel } from "@/models/Program";
import { requirePermissions } from "@/lib/permissions-server";
import z from "zod";
import { auth } from "@/lib/auth";

interface Params {
  params: Promise<{ id: string }>; // Updated: params is a Promise
}

const ProgramSchemaOptional = z.object({
  programCode: z.string().min(1).optional(),
  programName: z.string().min(1).optional(),
  semester: z.string().min(1).optional(),
  section: z.string().min(1).optional(),
  department: z.string().min(1).optional(),
  studentCount: z.coerce.number().min(1).optional(),
});

export async function GET(req: Request, { params }: Params) {
  try {
    await requirePermissions(["programs.read"]);
    await dbConnect();
    const session = await auth();
    const { id } = await params; // Await params first

    const program = await ProgramModel.findOne({ 
      _id: id, 
      documentCreatedBy: session?.user?.id 
    }); // Changed from find() to findOne()

    if (!program) {
      return NextResponse.json(
        { success: false, msg: "Program not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: program,
      msg: "Program fetched successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message || "An error occurred" },
      { status: error.message?.includes("Unauthorized") ? 401 : 403 }
    );
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    await requirePermissions(["programs.update"]);
    await dbConnect();
    const { id } = await params; // Await params

    const body = await req.json();
    const validated = ProgramSchemaOptional.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, msg: validated.error.issues.map(e => e.message).join(", ") },
        { status: 400 }
      );
    }

    if (body.programCode) {
      const exists = await ProgramModel.findOne({
        programCode: body.programCode.toUpperCase(),
        _id: { $ne: id }, 
      });

      if (exists) {
        return NextResponse.json(
          { success: false, msg: "Program code already exists" },
          { status: 400 }
        );
      }
    }

    const updated = await ProgramModel.findByIdAndUpdate(
      id, // Use awaited id
      body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, msg: "Program not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      msg: "Program updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message || "An error occurred" },
      { status: error.message?.includes("Unauthorized") ? 401 : 400 }
    );
  }
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    await requirePermissions(["programs.delete"]);
    await dbConnect();
    const { id } = await params; // Await params

    const deleted = await ProgramModel.findByIdAndDelete(id); // Use awaited id

    if (!deleted) {
      return NextResponse.json(
        { success: false, msg: "Program not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      msg: "Program deleted",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message || "An error occurred" },
      { status: error.message?.includes("Unauthorized") ? 401 : 403 }
    );
  }
}