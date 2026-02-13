import { NextResponse } from "next/server";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import dbConnect from "@/lib/db";
import { ProgramModel } from "@/models/Program";
import { auth } from "@/lib/auth";
import { requirePermissions } from "@/lib/permissions-server";

export const POST = async (req: Request) => {
    try {
        await dbConnect();
        await requirePermissions(["programs.create"]);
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
            "programCode",
            "programName",
            "semester",
            "section",
            "department",
            "studentCount",
        ];

        const errors: string[] = [];

        const validatedRows = await Promise.all(
            rows.map(async (row, index) => {
                // Trim all string fields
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

                if (isNaN(Number(row.studentCount)) || Number(row.studentCount) < 1) {
                    errors.push(
                        `Row ${index + 1}: studentCount must be a number >= 1`
                    );
                }

                const programDoc = await ProgramModel.findOne({
                    programCode: row.programCode?.toUpperCase(),
                    organisationId: session?.user?.organisationId,
                });

                if (programDoc) {
                    errors.push(
                        `Row ${index + 1}: Program with code '${row.programCode}' already exists`
                    );
                }

                return {
                    programCode: row.programCode?.toUpperCase(),
                    programName: row.programName,
                    semester: row.semester,
                    section: row.section,
                    department: row.department,
                    studentCount: Number(row.studentCount),
                };
            })
        );

        console.log(errors)

        if (errors.length > 0) {
            return NextResponse.json(
                {
                    success: false,
                    msg: "Formatting errors found",
                    errors,
                },
                { status: 400 }
            );
        }

        await ProgramModel.insertMany(validatedRows.map((row) => ({
            programCode: row.programCode,
            programName: row.programName,
            semester: row.semester,
            section: row.section,
            department: row.department,
            studentCount: row.studentCount,
            organisationId: session?.user?.organisationId,
            documentCreatedBy: session?.user?.id,
        })), { ordered: false });

        return NextResponse.json({
            success: true,
            msg: "Programs uploaded successfully!",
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
        await requirePermissions(["programs.delete"]);
        const session = await auth();

        const body = await req.json();
        const ids = body.ids as string | null;
        console.log(ids)

        if (!ids) {
            return NextResponse.json(
                { success: false, msg: "No ids provided" },
                { status: 400 }
            );
        }

        await ProgramModel.deleteMany({
            _id: { $in: ids },
            organisationId: session?.user?.organisationId,
        });

        return NextResponse.json({
            success: true,
            msg: "Programs deleted successfully!",
            count: ids.length,
        });
    } catch (err: any) {console.log(err)
        return NextResponse.json(
            {
                success: false,
                msg: err.message || "Server error",
            },
            { status: 500 }
        );
    }
}