import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import { UserModel } from "@/models/User"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = (body.name ?? "").trim()
    const email = (body.email ?? "").toLowerCase().trim()
    const password = body.password ?? ""
    const role = body.role ?? ""

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const validRoles = ["student", "faculty", "teacher", "admin", "staff", "hoi"]
    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 })
    }

    await dbConnect()

    const existing = await UserModel.findOne({ email }).lean()
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const user = new UserModel({
      name,
      email,
      password,
      role,
    })

    await user.save()

    return NextResponse.json({ id: user._id.toString() }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
