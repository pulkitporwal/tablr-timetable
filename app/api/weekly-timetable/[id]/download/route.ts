import { NextResponse } from "next/server";
import z from "zod";
import dbConnect from "@/lib/db";
import { requirePermissions } from "@/lib/permissions-server";
import { auth } from "@/lib/auth";
import { WeeklyTimetableModel } from "@/models/WeeklyTimetable";
import * as XLSX from "xlsx";

interface Params {
  params: Promise<{ id: string }>;
}

const DownloadSchema = z.object({
  type: z.enum(["program", "faculty"]),
  format: z.enum(["excel", "pdf", "jpg"]),
  programId: z.string().optional(),
  facultyId: z.string().optional(),
  options: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      footer: z.string().optional(),
      logoBase64: z.string().optional(),
    })
    .optional(),
});

export async function POST(req: Request, { params }: Params) {
  try {
    await requirePermissions(["weekly_timetable.read"]);;
    await dbConnect();
    const session = await auth();
    const { id } = await params;

    const body = await req.json();
    const parsed = DownloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, msg: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { type, format, programId, facultyId, options } = parsed.data;

    const timetable = await WeeklyTimetableModel.findOne({
      _id: id,
      documentCreatedBy: session?.user?.id,
    });

    if (!timetable) {
      return NextResponse.json(
        { success: false, msg: "Class timetable not found" },
        { status: 404 }
      );
    }

    if (format !== "excel") {
      return NextResponse.json(
        { success: false, msg: "PDF/JPG export not implemented yet" },
        { status: 501 }
      );
    }

    const workingDays: string[] = timetable.workingDays || [];
    const timeslots: { label: string; startTime?: string; endTime?: string; isFree?: boolean }[] = timetable.timeslots || [];
    const schedule: any = (timetable as any).schedule || {};

    const aoa: any[][] = [];
    const title = options?.title || timetable.name || "Timetable";
    const description = options?.description || "";
    const footer = options?.footer || "";

    // Header rows
    aoa.push([title]);
    if (description) aoa.push([description]);
    aoa.push([]);

    // Table header
    aoa.push(["Time", ...workingDays]);

    if (type === "program") {
      if (!programId) {
        return NextResponse.json(
          { success: false, msg: "programId is required for program export" },
          { status: 400 }
        );
      }
      const programEntry = schedule?.timetable?.[programId];
      if (!programEntry) {
        return NextResponse.json(
          { success: false, msg: "Program not found in schedule" },
          { status: 404 }
        );
      }

      timeslots.forEach((slot) => {
        const row: string[] = [];
        const timeLabel = slot.label || `${slot.startTime || ""} - ${slot.endTime || ""}`;
        row.push(timeLabel);
        workingDays.forEach((day) => {
          if (slot.isFree) {
            row.push("LUNCH BREAK");
            return;
          }
          const classInfo = programEntry.timetable?.[day]?.[slot.startTime || slot.label];
          if (classInfo) {
            const t = (classInfo.classType || "").toLowerCase();
            row.push(`${classInfo.courseCode} (${t})\n${classInfo.faculty}`);
          } else {
            row.push("");
          }
        });
        aoa.push(row);
      });
    } else {
      if (!facultyId) {
        return NextResponse.json(
          { success: false, msg: "facultyId is required for faculty export" },
          { status: 400 }
        );
      }
      timeslots.forEach((slot) => {
        const row: string[] = [];
        const timeLabel = slot.label || `${slot.startTime || ""} - ${slot.endTime || ""}`;
        row.push(timeLabel);
        workingDays.forEach((day) => {
          if (slot.isFree) {
            row.push("LUNCH BREAK");
            return;
          }
          let cell = "";
          const programs = Object.keys(schedule?.timetable || {});
          for (const pid of programs) {
            const entry = schedule.timetable[pid];
            const cls = entry.timetable?.[day]?.[slot.startTime || slot.label];
            if (cls && (cls.facultyCode === facultyId)) {
              const t = (cls.classType || "").toLowerCase();
              cell = `${cls.courseCode} (${t})\n${entry.program}`;
              break;
            }
          }
          row.push(cell);
        });
        aoa.push(row);
      });
    }

    if (footer) {
      aoa.push([]);
      aoa.push([footer]);
    }

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, type === "program" ? "Program" : "Faculty");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    const filenameBase =
      type === "program"
        ? (programId ? (schedule?.timetable?.[programId]?.program || "program") : "program")
        : (facultyId ? (schedule?.facultyWorkload?.[facultyId]?.name || "faculty") : "faculty");
    const headers = new Headers();
    headers.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    headers.set("Content-Disposition", `attachment; filename="timetable-${filenameBase}.xlsx"`);

    return new NextResponse(buf as any, { status: 200, headers });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error?.message || "Download failed" },
      { status: 400 }
    );
  }
}
