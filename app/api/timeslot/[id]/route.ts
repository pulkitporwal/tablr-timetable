import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { requirePermissions } from "@/lib/permissions-server";
import z from "zod";
import { TimeSlotModel } from "@/models/Timeslot";
import { auth } from "@/lib/auth";

interface Params {
  params: Promise<{ id: string }>; // Updated: params is a Promise
}

const TimeSlotSchemaOptional = z.object({
  label: z.string().min(1).optional(),
  isFree: z.boolean().optional(),
  durationMinutes: z.coerce.number().min(1).optional(),
  order: z.coerce.number().min(0).optional(),
});

export async function GET(req: Request, { params }: Params) {
  try {
    await requirePermissions(["timeslots.read"]);
    await dbConnect();
    const session = await auth();
    const { id } = await params;

    const timeslot = await TimeSlotModel.findOne({
      _id: id,
      documentCreatedBy: session?.user?.id,
    })
      .populate("documentCreatedBy");

    if (!timeslot) {
      return NextResponse.json(
        { success: false, msg: "Time slot not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: timeslot,
      msg: "Time slot fetched successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 403 }
    );
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    await requirePermissions(["timeslots.update"]);
    await dbConnect();
    const session = await auth();
    const { id } = await params;

    const body = await req.json();
    const validated = TimeSlotSchemaOptional.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, msg: validated.error.issues.map(e => e.message).join(", ") },
        { status: 400 }
      );
    }

    const payload: Record<string, any> = { ...validated.data };

    if (payload.label) {
      payload.label = payload.label.trim();
    }

    const updated = await TimeSlotModel.findOneAndUpdate(
      { _id: id, documentCreatedBy: session?.user?.id },
      payload,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, msg: "Time slot not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      msg: "Time slot updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 400 }
    );
  }
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    await requirePermissions(["timeslots.delete"]);
    await dbConnect();
    const session = await auth();
    const { id } = await params;

    const deleted = await TimeSlotModel.findOneAndDelete({
      _id: id,
      documentCreatedBy: session?.user?.id,
    });

    if (!deleted) {
      return NextResponse.json(
        { success: false, msg: "Time slot not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, msg: "Time slot deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 403 }
    );
  }
}
