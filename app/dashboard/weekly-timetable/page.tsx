"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import LoadingComponent from "@/components/ui/loading"
import { DataTable } from "@/components/ui/data-table"
import { columns, WeeklyTimetableRow } from "./columns"
import { toast } from "sonner"

const workingDayOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

const normalizeId = (value: any) => {
  if (!value) return ""
  if (typeof value === "string") return value
  if (typeof value === "number") return value.toString()
  if (typeof value === "object" && "_id" in value) {
    return (value as { _id?: string })?._id ?? ""
  }
  if (typeof value === "object" && "toString" in value) {
    return value.toString()
  }
  return ""
}

const WeeklyTimetablePage = () => {
  const [timetables, setTimetables] = useState<WeeklyTimetableRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTimetables = async () => {
      try {
        const response = await fetch("/api/weekly-timetable")
        const data = await response.json()

        if (data.success && Array.isArray(data.data)) {
          const withIds = data.data.map((item: any) => ({
            ...item,
            _id: normalizeId(item._id),
            // Ensure proper data structure for frontend
            programCodes: item.programCodes || [],
            courses: item.courses || [],
            faculty: item.faculty || [],
            timeslotIds: item.timeslots?.map((slot: any) => slot.timeslotId?.toString()) || [],
          }))
          setTimetables(withIds)
        } else {
          toast.error(data.msg || "Failed to load weekly timetables")
        }
      } catch (error) {
        console.error("Failed to load weekly timetables", error)
        toast.error("Failed to load weekly timetables")
      } finally {
        setLoading(false)
      }
    }

    fetchTimetables()
  }, [])

  const handleBulkDelete = async (selected: WeeklyTimetableRow[]) => {
    if (!selected.length) return
    const confirmed = window.confirm(
      `Delete ${selected.length} timetable${selected.length > 1 ? "s" : ""}? This action cannot be undone.`
    )
    if (!confirmed) return

    const ids = selected
      .map((item) => normalizeId(item._id))
      .filter((id): id is string => Boolean(id))

    try {
      await Promise.all(
        ids.map((id) =>
          fetch(`/api/weekly-timetable/${id}`, {
            method: "DELETE",
          })
            .then((res) => res.json())
            .then((data) => {
              if (!data.success) {
                throw new Error(data.msg || "Failed to delete timetable")
              }
            })
        )
      )

      setTimetables((prev) => prev.filter((timetable) => !ids.includes(normalizeId(timetable._id))))
      toast.success(`Deleted ${ids.length} timetable${ids.length > 1 ? "s" : ""}`)
    } catch (error) {
      console.error("Failed to delete timetables", error)
      toast.error("Failed to delete selected timetables")
    }
  }

  const workingDayFilters = useMemo(() => workingDayOptions, [])

  return (
    <PermissionGuard requiredPermissions={["weekly_timetable.read"]}>
      <div>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Weekly Timetables</h1>
            <p className="text-neutral-600">Build and manage weekly timetables for your programs</p>
          </div>
          <Link href="/dashboard/weekly-timetable/create">
            <Button>Create Timetable</Button>
          </Link>
        </div>
        <Separator />
        <div className="mt-8">
          {loading ? (
            <LoadingComponent size="10" />
          ) : (
            <DataTable<any,any>
              columns={columns}
              data={timetables}
              searchableColumns={["name", "description"]}
              selectKeysAndValues={{
                workingDays: workingDayFilters,
              }}
              bulkOptions={[
                {
                  option: "delete",
                  buttonLabel: "Delete Selected",
                  onBulkAction: async (rows) => handleBulkDelete(rows as WeeklyTimetableRow[]),
                },
              ]}
            />
          )}
        </div>
      </div>
    </PermissionGuard>
  )
}

export default WeeklyTimetablePage