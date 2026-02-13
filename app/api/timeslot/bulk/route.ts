import { NextResponse } from "next/server"
import Papa from "papaparse"
import * as XLSX from "xlsx"
import dbConnect from "@/lib/db"
import { requirePermissions } from "@/lib/permissions-server"
import { auth } from "@/lib/auth"
import { TimeSlotModel } from "@/models/Timeslot"

export const POST = async (req: Request) => {
  try {
    await dbConnect()
    await requirePermissions(["timeslots.create"])
    const session = await auth()

    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ success: false, msg: "No file uploaded" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const isCSV = file.name.endsWith(".csv")
    const isXLSX = file.name.endsWith(".xlsx") || file.name.endsWith(".xls")

    let rows: any[] = []

    if (isCSV) {
      const parsed = Papa.parse(buffer.toString(), {
        header: true,
        skipEmptyLines: true,
      })
      rows = parsed.data as any[]
    }

    if (isXLSX) {
      const workbook = XLSX.read(buffer, { type: "buffer" })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      rows = XLSX.utils.sheet_to_json(sheet)
    }

    if (!rows.length) {
      return NextResponse.json(
        { success: false, msg: "File is empty or unreadable" },
        { status: 400 }
      )
    }

    const requiredFields = ["label", "durationMinutes", "order", "isFree"]
    const errors: string[] = []
    const existingSlots = await TimeSlotModel.find({
      organisationId: session?.user?.organisationId,
    }).select("label")
    const existingLabels = new Set(existingSlots.map((slot) => slot.label))

    const validatedRows = rows.map((row, index) => {
      Object.keys(row).forEach((key) => {
        if (typeof row[key] === "string") {
          row[key] = row[key].trim()
        }
      })

      requiredFields.forEach((field) => {
        if (!row[field] || row[field].toString().trim() === "") {
          errors.push(`Row ${index + 1}: Missing field '${field}'`)
        }
      })

      const normalizedLabel = row.label?.trim()
      if (normalizedLabel && existingLabels.has(normalizedLabel)) {
        errors.push(`Row ${index + 1}: Label '${normalizedLabel}' already exists`)
      }

      const duration = Number(row.durationMinutes)
      if (isNaN(duration) || duration < 1) {
        errors.push(`Row ${index + 1}: durationMinutes must be >= 1`)
      }

      const order = Number(row.order)
      if (isNaN(order) || order < 0) {
        errors.push(`Row ${index + 1}: order must be >= 0`)
      }

      const isFreeValue = String(row.isFree).toLowerCase()
      const isFree = isFreeValue === "true" || isFreeValue === "1" || isFreeValue === "yes"

      if (normalizedLabel) {
        existingLabels.add(normalizedLabel)
      }

      return {
        label: normalizedLabel,
        durationMinutes: duration,
        order,
        isFree,
        organisationId: session?.user?.organisationId,
        documentCreatedBy: session?.user?.id,
      }
    })

    if (errors.length) {
      return NextResponse.json(
        { success: false, msg: "Formatting errors found", errors },
        { status: 400 }
      )
    }

    await TimeSlotModel.insertMany(validatedRows, { ordered: false })

    return NextResponse.json({
      success: true,
      msg: "Time slots uploaded successfully",
      count: validatedRows.length,
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message || "Server error" },
      { status: error.message?.includes("Unauthorized") ? 401 : 500 }
    )
  }
}

export const DELETE = async (req: Request) => {
  try {
    await dbConnect()
    await requirePermissions(["timeslots.delete"])
    const session = await auth()

    const body = await req.json()
    const ids = body?.ids

    if (!Array.isArray(ids) || !ids.length) {
      return NextResponse.json(
        { success: false, msg: "No time slots selected for deletion" },
        { status: 400 }
      )
    }

    const result = await TimeSlotModel.deleteMany({
      _id: { $in: ids },
      organisationId: session?.user?.organisationId,
    })

    return NextResponse.json({
      success: true,
      msg: "Time slots deleted successfully",
      count: result.deletedCount || 0,
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, msg: error.message || "Server error" },
      { status: error.message?.includes("Unauthorized") ? 401 : 500 }
    )
  }
}

