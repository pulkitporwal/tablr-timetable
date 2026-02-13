"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import LoadingComponent from "@/components/ui/loading"
import { DataTable } from "@/components/ui/data-table"
import { columns, FacultyRow } from "./columns"
import { toast } from "sonner"

const roleOptions = ["faculty", "teacher", "hoi"]

const FacultyPage = () => {
  const [faculty, setFaculty] = useState<FacultyRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const response = await fetch("/api/faculty")
        const data = await response.json()

        if (data.success && Array.isArray(data.data)) {
          setFaculty(data.data)
        } else {
          toast.error(data.msg || data.message || "Failed to load faculty members")
        }
      } catch (error) {
        console.error("Failed to load faculty", error)
        toast.error("Failed to load faculty members")
      } finally {
        setLoading(false)
      }
    }

    fetchFaculty()
  }, [])

  const handleBulkDelete = async (rows: FacultyRow[]) => {
    if (!rows.length) return
    const confirmed = window.confirm(
      `Delete ${rows.length} faculty member${rows.length > 1 ? "s" : ""}? This action cannot be undone.`
    )
    if (!confirmed) return

    try {
      await Promise.all(
        rows.map((member) =>
          fetch(`/api/faculty/${member._id}`, { method: "DELETE" }).then((res) => res.json())
        )
      )

      setFaculty((prev) => prev.filter((member) => !rows.find((row) => row._id === member._id)))
      toast.success("Selected faculty deleted")
    } catch (error) {
      console.error("Failed to delete faculty", error)
      toast.error("Failed to delete selected faculty")
    }
  }

  const roleFilters = useMemo(() => roleOptions, [])

  return (
    <PermissionGuard requiredPermissions={["faculty.read"]}>
      <div>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Faculty</h1>
            <p className="text-neutral-600">Manage your teaching staff and academic heads</p>
          </div>
          <Link href="/dashboard/faculty/create">
            <Button>Add Faculty</Button>
          </Link>
        </div>
        <Separator />
        <div className="mt-8">
          {loading ? (
            <LoadingComponent size="10" />
          ) : (
            <DataTable<any, any>
              columns={columns}
              data={faculty}
              searchableColumns={["name", "email"]}
              selectKeysAndValues={{
                role: roleFilters,
              }}
              bulkOptions={[
                {
                  option: "delete",
                  buttonLabel: "Delete Selected",
                  onBulkAction: async (rows) => handleBulkDelete(rows as FacultyRow[]),
                },
              ]}
            />
          )}
        </div>
      </div>
    </PermissionGuard>
  )
}

export default FacultyPage

