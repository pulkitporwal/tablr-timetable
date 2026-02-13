import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import { OrganisationModel } from "@/models/Organisation"
import { PermissionModel } from "@/models/Permissions"
import { seedPermissions } from "@/lib/seed-permissions"

export async function POST(req: Request) {
  try {
    await dbConnect()
    await seedPermissions();
    const body = await req.json()
    const name = (body.name ?? "").trim()
    const phone = (body.phone ?? "").trim()
    const email = (body.email ?? "").toLowerCase().trim()
    const password = body.password ?? ""
    const subscriptionPlan = body.subscriptionPlan ?? ""
    const timezone = body.settings?.timezone ?? body.timezone ?? ""
    const workingDays = body.settings?.workingDays ?? body.workingDays ?? []
    const planPermissions = await PermissionModel.find({ subscriptionPlan })
    console.log("planPermissions",planPermissions)
    const permissions = planPermissions.map((p: { _id: string }) => p._id)

    if (!name || !phone || !email || !password || !subscriptionPlan || !timezone || !Array.isArray(workingDays) || workingDays.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const validPlans = ["free", "basic", "premium", "enterprise"]
    if (!validPlans.includes(subscriptionPlan)) {
      return NextResponse.json({ error: "Invalid subscription plan" }, { status: 400 })
    }

    

    const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    const invalidDay = workingDays.find((d: string) => !validDays.includes(d))
    if (invalidDay) {
      return NextResponse.json({ error: "Invalid working day" }, { status: 400 })
    }

    const existing = await OrganisationModel.findOne({ email }).lean()
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const organisation = new OrganisationModel({
      name,
      phone,
      email,
      password,
      subscriptionPlan,
      settings: { timezone, workingDays },
      permissions,
    })

    await organisation.save()

    return NextResponse.json({ id: organisation._id.toString() }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
