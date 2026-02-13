import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { requirePermissions } from "@/lib/permissions-server";
import { auth } from "@/lib/auth";
import z from "zod";
import { TimeSlotModel } from "@/models/Timeslot";

const TimeSlotSchema = z.object({
  label: z.string().min(1),
  isFree: z.boolean(),
  durationMinutes: z.coerce.number().min(1),
  order: z.coerce.number().min(0),
});

export async function GET() {
  try {
    await requirePermissions(["timeslots.read"]);
    await dbConnect();

    const session = await auth();

    const timeslots = await TimeSlotModel.find({
      organisationId: session?.user?.organisationId,
    })
      .populate("documentCreatedBy")
      .sort({ order: 1 });

    return NextResponse.json({
      success: true,
      msg: "Time slots fetched successfully",
      data: timeslots,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 403 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermissions(["timeslots.create"]);
    await dbConnect();

    const session = await auth();
    const body = await req.json();

    const validated = TimeSlotSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, msg: validated.error.issues.map(e => e.message).join(", ") },
        { status: 400 }
      );
    }

    const data = validated.data;
    const normalizedLabel = data.label.trim();

    const existing = await TimeSlotModel.findOne({
      label: normalizedLabel,
      organisationId: session?.user?.organisationId,
    });

    if (existing) {
      return NextResponse.json(
        { success: false, msg: "A time slot with this label already exists" },
        { status: 400 }
      );
    }

    const timeslot = await TimeSlotModel.create({
      ...data,
      label: normalizedLabel,
      organisationId: session?.user?.organisationId,
      documentCreatedBy: session?.user?.id,
    });

    return NextResponse.json(
      { success: true, data: timeslot, msg: "Time slot created successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg.includes("Unauthorized") ? 401 : 400 }
    );
  }
}
