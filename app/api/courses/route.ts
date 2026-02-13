import { NextResponse } from "next/server";
import { CourseModel } from "@/models/Course";
import dbConnect from "@/lib/db";
import { requirePermissions } from "@/lib/permissions-server";
import { auth } from "@/lib/auth";
import z from "zod";
import { ProgramModel } from "@/models/Program";
import { UserModel } from "@/models/User";

const CourseSchema = z.object({
    courseCode: z.string().min(1, "Course code is required"),
    courseName: z.string().min(1, "Course name is required"),
    programs: z.array(z.string().min(1)).min(1, "Select at least one program"),
    classesType: z.enum(["lecture", "tutorial", "lab"]),
    credits: z.coerce.number().min(1, "Credits must be at least 1"),
    classesCount: z.coerce.number().min(1, "Classes count must be at least 1"),
    faculty: z.array(z.string().min(1)).optional(),
});

export async function GET() {
    try {
        await requirePermissions(["courses.read"]);
        await dbConnect();
        const session = await auth();

        const courses = await CourseModel.find({ organisationId: session?.user?.organisationId })
            .populate("programs")
            .populate("faculty", "name email designation role")
            .sort({ courseCode: 1 });

        return NextResponse.json({ msg: "Courses fetched successfully", success: true, data: courses });
    } catch (error: any) {
        console.log(error)  
        return NextResponse.json(
            { success: false, msg: error.msg },
            { status: 403 }
        );
    }
}

export async function POST(req: Request) {
    try {
        await requirePermissions(["courses.create"]);
        await dbConnect();
        const session = await auth();

        const body = await req.json();

        const parsed = CourseSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { success: false, msg: parsed.error.issues.map((e) => e.message).join(", ") },
                { status: 400 }
            );
        }
        const programIds = Array.from(new Set(parsed.data.programs));
        const facultyIds = Array.from(new Set(parsed.data.faculty ?? []));

        const programs = await ProgramModel.find({
            _id: { $in: parsed.data.programs },
            organisationId: session?.user?.organisationId,
        }).select("_id programCode")

        if (!programs.length) {
            return NextResponse.json(
                { success: false, msg: "Selected programs were not found" },
                { status: 404 }
            );
        }

        const foundIds = new Set(programs.map(program => program._id.toString()));
        const missing = programIds.filter(id => !foundIds.has(id));
        if (missing.length) {
            return NextResponse.json(
                { success: false, msg: `Some programs were not found: ${missing.join(", ")}` },
                { status: 404 }
            );
        }

        let facultyDocs: { _id: string }[] = [];
        if (facultyIds.length) {
            facultyDocs = await UserModel.find({
                _id: { $in: facultyIds },
                organisationId: session?.user?.organisationId,
                role: { $in: ["faculty", "teacher", "hoi"] }
            }).select("_id");

            const facultyFound = new Set(facultyDocs.map((doc) => doc._id.toString()));
            const missingFaculty = facultyIds.filter((id) => !facultyFound.has(id));
            if (missingFaculty.length) {
                return NextResponse.json(
                    { success: false, msg: `Some faculty were not found: ${missingFaculty.join(", ")}` },
                    { status: 404 }
                );
            }
        }

        const existingCourse = await CourseModel.findOne({
            courseCode: parsed.data.courseCode.toUpperCase(),
            organisationId: session?.user?.organisationId,
        });
        if (existingCourse) {
            return NextResponse.json(
                { success: false, msg: "Course code already exists" },
                { status: 400 }
            );
        }

        const course = await CourseModel.create({
            ...parsed.data,
            courseCode: parsed.data.courseCode.toUpperCase(),
            organisationId: session?.user?.organisationId,
            programs: programIds,
            programCodes: programIds
                .map(id => programs.find(program => program._id.toString() === id)?.programCode?.toUpperCase())
                .filter((code): code is string => Boolean(code)),
            faculty: facultyIds,
            documentCreatedBy: session?.user?.id,
        });


        return NextResponse.json(
            { success: true, data: course, msg: "Course created successfully" },
            { status: 201 }
        );
    } catch (error: any) {
        console.log(error)
        return NextResponse.json(
            { success: false, msg: error.msg },
            { status: 403 }
        );
    }
}
