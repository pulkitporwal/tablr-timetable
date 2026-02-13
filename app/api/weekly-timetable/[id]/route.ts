import { NextResponse } from "next/server";
import z from "zod";
import dbConnect from "@/lib/db";
import { requirePermissions } from "@/lib/permissions-server";
import { auth } from "@/lib/auth";
import { WeeklyTimetableModel } from "@/models/WeeklyTimetable";
import { TimeSlotModel } from "@/models/Timeslot";
import { ProgramModel } from "@/models/Program";
import { CourseModel } from "@/models/Course";
import { UserModel } from "@/models/User";

interface Params {
  params: Promise<{ id: string }>; // Updated: params is a Promise
}

const workingDayEnum = z.enum([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

const TimetableUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  workingDays: z.array(workingDayEnum).min(1).optional(),
  timeslotIds: z.array(z.string()).min(1).optional(),
  programIds: z.array(z.string()).min(1).optional(),
  courseIds: z.array(z.string()).min(1).optional(),
  facultyIds: z.array(z.string()).min(1).optional(),
  schedule: z.any(),
});

const buildEmptySchedule = (workingDays: string[], timeslots: { label: string }[]) => {
  const template: Record<string, Record<string, null>> = {};
  workingDays.forEach(day => {
    template[day] = {};
    timeslots.forEach(slot => {
      template[day][slot.label] = null;
    });
  });
  return template;
};

export async function GET(req: Request, { params }: Params) {
  try {
    await requirePermissions(["weekly_timetable.read"]);;
    await dbConnect();
    ProgramModel.modelName;
    CourseModel.modelName;
    UserModel.modelName;
    TimeSlotModel.modelName;
    const session = await auth();
    const { id } = await params;

    const timetable = await WeeklyTimetableModel.findOne({
      _id: id,
      organisationId: session?.user?.organisationId,
    })
      .populate("programCodes")
      .populate("courses")
      .populate("faculty");

    if (!timetable) {
      return NextResponse.json(
        { success: false, msg: "Class timetable not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: timetable });
  } catch (error: any) {
    console.log(error)
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg?.includes("Unauthorized") ? 401 : 403 }
    );
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    await requirePermissions(["weekly_timetable.update"]);;
    await dbConnect();
    const session = await auth();
    const { id } = await params;

    const body = await req.json();

    console.log(body)

    const parsed = TimetableUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, msg: parsed.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const existing = await WeeklyTimetableModel.findOne({
      _id: id,
      organisationId: session?.user?.organisationId,
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, msg: "Class timetable not found" },
        { status: 404 }
      );
    }

    const updatePayload: Record<string, any> = {};
    const data = parsed.data;
    let timeslotsToPersist = existing.timeslots as { label: string; isFree: boolean; timeslotId?: string }[];

    if (data.name !== undefined) updatePayload.name = data.name;
    if (data.description !== undefined) updatePayload.description = data.description;
    if (data.programIds) updatePayload.programCodes = data.programIds;
    if (data.courseIds) updatePayload.courses = data.courseIds;
    if (data.facultyIds) updatePayload.faculty = data.facultyIds;
    if (data.workingDays) updatePayload.workingDays = data.workingDays;

    if (data.timeslotIds) {
      const timeslots = await TimeSlotModel.find({
        _id: { $in: data.timeslotIds },
        organisationId: session?.user?.organisationId,
      }).sort({ order: 1 });

      if (timeslots.length !== data.timeslotIds.length) {
        return NextResponse.json(
          { success: false, msg: "One or more timeslots could not be found" },
          { status: 404 }
        );
      }

      console.log(timeslots)

      timeslotsToPersist = timeslots.map((slot: any) => {
        const parseTimes = (label: string) => {
          const parts = label.split("-").map((s: string) => s.trim());
          if (parts.length === 2) return { start: parts[0], end: parts[1] };
          return { start: slot.startTime ?? "", end: slot.endTime ?? "" };
        };
        const { start, end } = parseTimes(slot.label);
        return {
          timeslotId: slot._id,
          label: slot.label,
          durationMinutes: slot.durationMinutes,
          startTime: slot.startTime ?? start,
          endTime: slot.endTime ?? end,
          order: slot.order,
          isFree: slot.isFree,
        };
      });

      updatePayload.timeslots = timeslotsToPersist;
    }

    const workingDaysToUse = updatePayload.workingDays ?? existing.workingDays;

    if (data.schedule) {
      updatePayload.schedule = data.schedule;
    } else if (data.timeslotIds || data.workingDays) {
      updatePayload.schedule = buildEmptySchedule(workingDaysToUse, timeslotsToPersist);
    }

    if ((existing as any).updateCount !== undefined && existing.updateCount >= 3) {
      return NextResponse.json(
        { success: false, msg: "Update limit reached (3). Create a new timetable to make further changes." },
        { status: 400 }
      );
    }

    const updated = await WeeklyTimetableModel.findOneAndUpdate(
      { _id: id, organisationId: session?.user?.organisationId },
      { $set: updatePayload, $inc: { updateCount: 1 } },
      { new: true, runValidators: true }
    )
      .populate("programCodes")
      .populate("courses")
      .populate("faculty");

    if (!updated) {
      return NextResponse.json(
        { success: false, msg: "Class timetable not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated, msg: "Class timetable updated successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg?.includes("Unauthorized") ? 401 : 400 }
    );
  }
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    await requirePermissions(["weekly_timetable.delete"]);;
    await dbConnect();
    const session = await auth();
    const { id } = await params;

    const deleted = await WeeklyTimetableModel.findOneAndDelete({
      _id: id,
      organisationId: session?.user?.organisationId,
    });

    if (!deleted) {
      return NextResponse.json(
        { success: false, msg: "Class timetable not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, msg: "Class timetable deleted successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: error.msg?.includes("Unauthorized") ? 401 : 403 }
    );
  }
}

