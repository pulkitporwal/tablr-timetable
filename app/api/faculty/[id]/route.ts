import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import { UserModel } from "@/models/User"
import { requirePermissions } from "@/lib/permissions-server"
import z from "zod"
import { auth } from "@/lib/auth"

interface Params {
  params: Promise<{ id: string }>; // Updated: params is a Promise
}

const FacultyUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  phone: z.string().optional(),
  dob: z.string().or(z.date()).optional(),
  profilePhoto: z.string().optional(),
  designation: z.string().optional(),
  role: z.enum(["faculty", "teacher", "hoi"]).optional(),
  permissions: z.array(z.string()).optional(),
})

export async function GET(req: Request, { params }: Params) {
  try {
    await requirePermissions(["faculty.read"])
    await dbConnect()
    const session = await auth()
    const { id } = await params;

    const faculty = await UserModel.findOne({
      _id: id,
      role: { $in: ["faculty", "teacher", "hoi"] },
      organisationId: session?.user?.organisationId || null,
    })
      .populate("permissions")
      .populate("organisationId")

    if (!faculty) {
      return NextResponse.json(
        { success: false, msg: "Faculty member not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: faculty,
      msg: "Faculty member fetched successfully",
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message },
      { status: error.message?.includes("Unauthorized") ? 401 : 403 }
    )
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    await requirePermissions(["faculty.update"])
    await dbConnect()
    const session = await auth()
    const { id } = await params;

    const body = await req.json()
    const parsed = FacultyUpdateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, msg: parsed.error.issues.map((issue) => issue.message).join(", ") },
        { status: 400 }
      )
    }

    if (parsed.data.email) {
      const emailExists = await UserModel.findOne({
        email: parsed.data.email.toLowerCase(),
        _id: { $ne: id },
      })
      if (emailExists) {
        return NextResponse.json(
          { success: false, msg: "Email already in use" },
          { status: 400 }
        )
      }
    }

    const payload: Record<string, any> = { ...parsed.data }
    if (payload.email) {
      payload.email = payload.email.toLowerCase()
    }

    const updated = await UserModel.findOneAndUpdate(
      {
        _id: id,
        role: { $in: ["faculty", "teacher", "hoi"] },
        organisationId: session?.user?.organisationId || null,
      },
      payload,
      { new: true, runValidators: true }
    )

    if (!updated) {
      return NextResponse.json(
        { success: false, msg: "Faculty member not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: updated,
      msg: "Faculty member updated successfully",
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message },
      { status: error.message?.includes("Unauthorized") ? 401 : 400 }
    )
  }
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    await requirePermissions(["faculty.delete"])
    await dbConnect()
    const session = await auth()
    const { id } = await params;

    const deleted = await UserModel.findOneAndDelete({
      _id: id,
      role: { $in: ["faculty", "teacher", "hoi"] },
      organisationId: session?.user?.organisationId || null,
    })

    if (!deleted) {
      return NextResponse.json(
        { success: false, msg: "Faculty member not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, msg: "Faculty member deleted successfully" })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message },
      { status: error.message?.includes("Unauthorized") ? 401 : 403 }
    )
  }
}

