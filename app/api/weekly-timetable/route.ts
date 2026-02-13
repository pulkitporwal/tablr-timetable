import { NextResponse } from "next/server";
import z from "zod";
import dbConnect from "@/lib/db";
import { requirePermissions } from "@/lib/permissions-server";
import { auth } from "@/lib/auth";
import { WeeklyTimetableModel } from "@/models/WeeklyTimetable";
import { TimeSlotModel } from "@/models/Timeslot";
import WeeklyTimetableScheduler from "@/scripts/weekly-timetable-schedule";
import { UserModel } from "@/models/User";
import { ProgramModel } from "@/models/Program";
import { CourseModel } from "@/models/Course";
import WeeklyClassTimetableScheduler from "@/scripts/weekly-timetable-schedule";

const workingDayEnum = z.enum([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

const BaseScheduleSchema = z.record(z.string(), z.record(z.string(), z.any()));

const TimetableSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  workingDays: z.array(workingDayEnum).min(1, "Select at least one working day"),
  timeslotIds: z.array(z.string()).min(1, "Select at least one timeslot"),
  programIds: z.array(z.string()).min(1, "Select at least one program"),
  courseIds: z.array(z.string()).min(1, "Select at least one course"),
  facultyIds: z.array(z.string()).min(1, "Select at least one faculty member"),
  schedule: BaseScheduleSchema.optional(),
  reservedSlots: z.array(z.object({
    day: workingDayEnum,
    timeslotId: z.string(),
    programId: z.string().optional(),
    courseId: z.string().optional(),
  })).optional(),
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

export async function GET() {
  try {
    await requirePermissions(["weekly_timetable.read"]);
    await dbConnect();
    const session = await auth();

    const timetables = await WeeklyTimetableModel.find({
      organisationId: session?.user?.organisationId,
    })
      .populate("programCodes")
      .populate("courses")
      .populate("faculty")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      msg: "Class timetables fetched successfully",
      data: timetables,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.msg },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermissions(["weekly_timetable.create"]);
    await dbConnect();
    const session = await auth();

    const body = await req.json();
    const parsed = TimetableSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, msg: parsed.error.issues.map(issue => issue.message).join(", ") },
        { status: 400 }
      );
    }

    const { workingDays, timeslotIds, programIds, courseIds, facultyIds, name, description, reservedSlots = [] } = parsed.data;

    // Fetch all data
    const timeslots = await TimeSlotModel.find({
      _id: { $in: timeslotIds },
      documentCreatedBy: session?.user?.id,
    }).sort({ order: 1 });

    if (timeslots.length !== timeslotIds.length) {
      return NextResponse.json(
        { success: false, msg: "One or more timeslots could not be found" },
        { status: 404 }
      );
    }

    const courses = await CourseModel.find({
      _id: { $in: courseIds },
      documentCreatedBy: session?.user?.id,
    });

    if (courses.length !== courseIds.length) {
      return NextResponse.json(
        { success: false, msg: "One or more courses could not be found" },
        { status: 404 }
      );
    }

    const programs = await ProgramModel.find({
      _id: { $in: programIds },
      documentCreatedBy: session?.user?.id,
    });

    if (programs.length !== programIds.length) {
      return NextResponse.json(
        { success: false, msg: "One or more programs could not be found" },
        { status: 404 }
      );
    }

    const faculty = await UserModel.find({
      _id: { $in: facultyIds.map(id => id.toString()) },
      organisationId: session?.user?.organisationId,
      role: { $in: ["faculty", "teacher", "hoi"] }
    });

    if (faculty.length !== facultyIds.length) {
      return NextResponse.json(
        { success: false, msg: "One or more faculty members could not be found" },
        { status: 404 }
      );
    }

    // Format data correctly
    const formattedTimeslots = timeslots.map((slot: any) => ({
      timeslotId: slot._id.toString(),
      label: slot.label,
      order: slot.order,
      isFree: slot.isFree,
    }));

    const courseCodeById = new Map<string, string>();
    courses.forEach((c: any) => courseCodeById.set(c._id.toString(), c.courseCode));

    const formattedCourses = courses.map((course: any) => ({
      courseCode: course.courseCode,
      courseName: course.courseName,
      classesPerWeek: course.classesCount,
      classesType: course.classesType,
      courseCredit: course.credits,
      courseFor: Array.isArray(course.programs) && course.programs.length
        ? course.programs.map((pid: any) => pid.toString())
        : programIds.map(id => id.toString()),
    }));

    const formattedPrograms = programs.map((program: any) => ({
      programId: program._id.toString(),
      programName: program.programName,
      semester: program.semester,
      section: program.section,
    }));

    const formattedFaculty = faculty.map((f: any) => ({
      facultyCode: f._id.toString(),
      facultyName: f.name,
      courses: Array.isArray(f.courses) && f.courses.length
        ? f.courses
            .map((cid: any) => courseCodeById.get(cid.toString()))
            .filter((code: any): code is string => Boolean(code))
        : courses.map(c => c.courseCode),
    }));

    // Debug logs
    console.log("✓ Formatted Courses:", formattedCourses.length);
    console.log("✓ Formatted Programs:", formattedPrograms.length);
    console.log("✓ Formatted Faculty:", formattedFaculty.length);

    // Create scheduler and generate
    const scheduler = new WeeklyClassTimetableScheduler(
      formattedCourses,
      formattedPrograms,
      formattedFaculty,
      workingDays,
      formattedTimeslots,
    );

    const generatedSchedule: any = scheduler.generateSchedule();

    console.log("✓ Schedule generated with programs:", Object.keys(generatedSchedule.timetable).length);

    // Handle reserved slots (your existing code)
    const timeslotLabelMap = new Map<string, string>();
    formattedTimeslots.forEach((slot: any) => {
      timeslotLabelMap.set(slot.timeslotId.toString(), slot.label);
    });

    // Apply reserved slots if any
    if (reservedSlots.length > 0) {
      const reservedSlotsMap = new Map<string, { programId?: string; courseId?: string }>();
      reservedSlots.forEach((rs) => {
        const slotLabel = timeslotLabelMap.get(rs.timeslotId);
        if (slotLabel) {
          const key = `${rs.day}-${slotLabel}`;
          reservedSlotsMap.set(key, { programId: rs.programId, courseId: rs.courseId });
        }
      });

      Object.keys(generatedSchedule.timetable).forEach((programId: any) => {
        const programEntry = generatedSchedule.timetable[programId];

        workingDays.forEach((day) => {
          formattedTimeslots.forEach((slot: any) => {
            const slotLabel = slot.label;
            const key = `${day}-${slotLabel}`;
            const reserved = reservedSlotsMap.get(key);

            if (reserved) {
              if (!reserved.programId || reserved.programId === "all" || reserved.programId === programId) {
                if (reserved.courseId) {
                  const assignedCourse = courses.find((c: any) => c._id.toString() === reserved.courseId);
                  const assignedFaculty = faculty.find((f: any) =>
                    Array.isArray(f.courses) && f.courses.some((cid: any) => cid.toString() === reserved.courseId)
                  );

                  if (assignedCourse && assignedFaculty) {
                    programEntry.timetable[day][slotLabel] = {
                      courseCode: assignedCourse.courseCode,
                      courseName: assignedCourse.courseName,
                      faculty: assignedFaculty.name,
                      facultyCode: assignedFaculty._id.toString(),
                      classType: assignedCourse.classesType,
                    };
                  } else {
                    programEntry.timetable[day][slotLabel] = "reserved";
                  }
                } else {
                  programEntry.timetable[day][slotLabel] = "reserved";
                }
              }
            }
          });
        });
      });
    }

    const schedule = {
      timetable: generatedSchedule.timetable,
      facultyWorkload: generatedSchedule.facultyWorkload,
    };

    const timetable = await WeeklyTimetableModel.create({
      name,
      description,
      workingDays,
      organisationId: session?.user?.organisationId,
      timeslots: formattedTimeslots,
      programCodes: programIds,
      courses: courseIds,
      faculty: facultyIds,
      schedule,
      documentCreatedBy: session?.user?.id,
    });

    return NextResponse.json(
      { success: true, data: timetable, msg: "Class timetable created successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating timetable:", error);
    return NextResponse.json(
      { success: false, msg: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}