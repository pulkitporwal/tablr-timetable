import { NextResponse } from "next/server";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import dbConnect from "@/lib/db";
import { ProgramModel } from "@/models/Program";
import { CourseModel } from "@/models/Course";
import { auth } from "@/lib/auth";
import { requirePermissions } from "@/lib/permissions-server";

export const POST = async (req: Request) => {
    try {
        await dbConnect();
        await requirePermissions(["courses.create"]);
        const session = await auth();

        const formData = await req.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json(
                { success: false, msg: "No file uploaded" },
                { status: 400 }
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const isCSV = file.name.endsWith(".csv");
        const isXLSX = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");

        let rows: any[] = [];

        if (isCSV) {
            const parsed = Papa.parse(buffer.toString(), {
                header: true,
                skipEmptyLines: true,
            });
            rows = parsed.data as any[];
        }

        if (isXLSX) {
            const workbook = XLSX.read(buffer, { type: "buffer" });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            rows = XLSX.utils.sheet_to_json(sheet);
        }

        if (rows.length === 0) {
            return NextResponse.json(
                { success: false, msg: "File is empty or unreadable" },
                { status: 400 }
            );
        }

        const requiredFields = [
            "courseCode",
            "courseName",
            "classesType",
            "credits",
            "classesCount",
        ];

        const errors: string[] = [];

        const existingCourses = await CourseModel.find({
            organisationId: session?.user?.organisationId,
        }).select("courseCode");
        const existingCodes = new Set(existingCourses.map((course) => course.courseCode));

        const validatedRows = await Promise.all(
            rows.map(async (row, index) => {
                Object.keys(row).forEach((key) => {
                    if (typeof row[key] === "string") {
                        row[key] = row[key].trim();
                    }
                });

                requiredFields.forEach((field) => {
                    if (!row[field] || row[field].toString().trim() === "") {
                        errors.push(`Row ${index + 1}: Missing field '${field}'`);
                    }
                });

                const rawProgramField = row.programCodes ?? row.programCode;
                if (!rawProgramField || rawProgramField.toString().trim() === "") {
                    errors.push(`Row ${index + 1}: Missing field 'programCodes'`);
                }

                const parsedProgramCodes = (Array.isArray(rawProgramField) ? rawProgramField : rawProgramField?.toString().split(/[,|;]/) ?? [])
                    .map((value: string) => value.trim().toUpperCase())
                    .filter(Boolean);
                const uniqueProgramCodes = Array.from(new Set(parsedProgramCodes));

                if (!parsedProgramCodes.length) {
                    errors.push(`Row ${index + 1}: Provide at least one program code`);
                }

                const validTypes = ["lecture", "tutorial", "lab"];
                if (row.classesType && !validTypes.includes(row.classesType?.toLowerCase())) {
                    errors.push(
                        `Row ${index + 1}: Invalid classesType '${row.classesType}'. Allowed: lecture, tutorial, lab`
                    );
                }

                if (row.credits && (isNaN(Number(row.credits)) || Number(row.credits) < 1)) {
                    errors.push(`Row ${index + 1}: credits must be a number >= 1`);
                }

                if (row.classesCount && (isNaN(Number(row.classesCount)) || Number(row.classesCount) < 1)) {
                    errors.push(`Row ${index + 1}: classesCount must be a number >= 1`);
                }

                const normalizedCourseCode = row.courseCode?.toUpperCase();
                if (normalizedCourseCode && existingCodes.has(normalizedCourseCode)) {
                    errors.push(`Row ${index + 1}: Course '${normalizedCourseCode}' already exists`);
                }

                const programDocs = uniqueProgramCodes.length
                    ? await ProgramModel.find({
                        programCode: { $in: uniqueProgramCodes },
                        organisationId: session?.user?.organisationId,
                    })
                    : [];

                const foundProgramCodes = new Set(programDocs.map(program => program.programCode?.toUpperCase()));
                const missingCodes = uniqueProgramCodes.filter(code => !foundProgramCodes.has(code));
                if (missingCodes.length) {
                    errors.push(
                        `Row ${index + 1}: Program codes not found - ${missingCodes.join(", ")}`
                    );
                }

                const programMapByCode = new Map(
                    programDocs.map(program => [program.programCode?.toUpperCase(), program])
                );
                const orderedProgramIds = uniqueProgramCodes
                    .map(code => programMapByCode.get(code))
                    .filter((programDoc): programDoc is typeof programDocs[number] => Boolean(programDoc))
                    .map(programDoc => programDoc._id);

                if (normalizedCourseCode) {
                    existingCodes.add(normalizedCourseCode);
                }

                return {
                    courseCode: normalizedCourseCode,
                    courseName: row.courseName,
                    programs: orderedProgramIds,
                    programCodes: uniqueProgramCodes,
                    classesType: row.classesType?.toLowerCase(),
                    credits: Number(row.credits),
                    classesCount: Number(row.classesCount),
                    organisationId: session?.user?.organisationId,
                    documentCreatedBy: session?.user?.id,
                };
            })
        );

        console.log(errors)

        if (errors.length > 0) {
            return NextResponse.json(
                { success: false, msg: "Formatting errors found", errors },
                { status: 400 }
            );
        }

        await CourseModel.insertMany(validatedRows, { ordered: false });

        return NextResponse.json({
            success: true,
            msg: "Courses uploaded successfully!",
            count: validatedRows.length,
        });
    } catch (err: any) {
        return NextResponse.json(
            {
                success: false,
                msg: err.message || "Server error",
            },
            { status: 500 }
        );
    }
};

export const DELETE = async (req: Request) => {
    try {
        await dbConnect();
        await requirePermissions(["courses.delete"]);
        const session = await auth();

        const body = await req.json();
        const ids = body?.ids;

        if (!Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json(
                { success: false, msg: "No courses selected for deletion" },
                { status: 400 }
            );
        }

        const result = await CourseModel.deleteMany({
            _id: { $in: ids },
            organisationId: session?.user?.organisationId,
        });

        return NextResponse.json({
            success: true,
            msg: "Courses deleted successfully",
            count: result.deletedCount || 0,
        });
    } catch (err: any) {
        return NextResponse.json(
            { success: false, msg: err.message || "Server error" },
            { status: err.message?.includes("Unauthorized") ? 401 : 500 }
        );
    }
};
