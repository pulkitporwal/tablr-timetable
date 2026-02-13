"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import LoadingComponent from "@/components/ui/loading"
import { TimeSlot } from "@/types"
import { columns } from "./columns"
import { toast } from "sonner"
import { AnyARecord } from "dns"

const TimeslotsPage = () => {
  const [timeslots, setTimeslots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTimeslots = async () => {
      try {
        const response = await fetch("/api/timeslot")
        const data = await response.json()

        if (data.success) {
          setTimeslots(Array.isArray(data.data) ? data.data : [])
        } else {
          toast.error(data.msg || "Failed to load timeslots")
        }
      } catch (error) {
        console.error("Failed to load timeslots", error)
        toast.error("Failed to load timeslots")
      } finally {
        setLoading(false)
      }
    }

    fetchTimeslots()
  }, [])

  const handleBulkDelete = async (rows: TimeSlot[]) => {
    if (!rows.length) return
    const confirmed = window.confirm(
      `Delete ${rows.length} time slot${rows.length > 1 ? "s" : ""}? This action cannot be undone.`
    )
    if (!confirmed) return

    try {
      const ids = rows
        .map((row) => (typeof row._id === "string" ? row._id : row._id?.toString()))
        .filter((id): id is string => Boolean(id))
      const response = await fetch("/api/timeslot/bulk", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      })
      const data = await response.json()

      if (!data.success) {
        toast.error(data.msg || "Failed to delete selected time slots")
        return
      }

      setTimeslots((prev) =>
        prev.filter((slot) => {
          const slotId = typeof slot._id === "string" ? slot._id : slot._id?.toString()
          return !ids.includes(slotId || "")
        })
      )
      toast.success("Time slots deleted")
    } catch (error) {
      console.error("Failed to delete timeslots", error)
      toast.error("Failed to delete selected time slots")
    }
  }

  const orderFilters = useMemo(() => {
    const values = Array.from(new Set(timeslots.map((slot) => slot.order))).sort((a, b) => a - b)
    return values.map((value) => value.toString())
  }, [timeslots])

  return (
    <PermissionGuard requiredPermissions={["timeslots.read"]}>
      <div>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Time Slots</h1>
            <p className="text-neutral-600">Manage the slots used when building timetables</p>
          </div>
          <Link href="/dashboard/timeslots/create">
            <Button>Add Time Slot</Button>
          </Link>
        </div>
        <Separator />
        <div className="mt-8">
          {loading ? (
            <LoadingComponent size="10" />
          ) : (
            <DataTable<any,any>
              columns={columns}
              data={timeslots}
              searchableColumns={['label']}
              selectKeysAndValues={{
                isFree: ["true", "false"],
                order: orderFilters.length ? orderFilters : ["0", "1", "2", "3"],
              }}
              bulkOptions={[
                {
                  option: "delete",
                  buttonLabel: "Delete Selected",
                  onBulkAction: async (rows) => {
                    await handleBulkDelete(rows as TimeSlot[])
                  },
                },
              ]}
            />
          )}
        </div>
      </div>
    </PermissionGuard>
  )
}

export default TimeslotsPage

