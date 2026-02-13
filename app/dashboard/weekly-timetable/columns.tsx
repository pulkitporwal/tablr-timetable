"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { WeeklyTimetable, Course, Program, User } from "@/types"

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

type WeeklyTimetableRow = WeeklyTimetable & {
  _id: string
  programCodes?: (Program & { _id: string })[]
  courses?: (Course & { _id: string })[]
  faculty?: (User & { _id: string })[]
}

const handleDelete = async (id?: string) => {
  if (!id) return
  const confirmed = window.confirm("Delete this timetable? This action cannot be undone.")
  if (!confirmed) return

  try {
    const response = await fetch(`/api/weekly-timetable/${id}`, { method: "DELETE" })
    const data = await response.json()

    if (data.success) {
      window.location.reload()
    } else {
      alert(data.msg || "Failed to delete timetable")
    }
  } catch (error) {
    console.error("Failed to delete timetable", error)
    alert("Failed to delete timetable")
  }
}

export const columns: ColumnDef<WeeklyTimetableRow>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        className="accent-primary border"
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const name = row.getValue<string>("name") ?? ""
      return <Link href={`/dashboard/weekly-timetable/${normalizeId(row.original._id)}/details`} className="text-primary font-medium underline" >{name}</Link>
    },
  },
  {
    accessorKey: "workingDays",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Working Days
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const days = row.getValue<string[]>("workingDays") ?? []
      return <span>{Array.isArray(days) ? days.join(", ") : "—"}</span>
    },
    filterFn: (row, id, value) => {
      const days = row.getValue<string[]>(id) ?? []
      return Array.isArray(days) && value ? days.includes(value) : Array.isArray(days)
    },
  },
  {
    accessorKey: "programCodes",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Programs
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const programs = row.original.programCodes ?? []
      // Display program names instead of just count
      const programNames = programs.map((prog: any) => 
        typeof prog === 'object' ? prog.programName || prog.programCode : prog
      ).filter(Boolean)
      return <span>{programNames.length > 0 ? programNames.join(', ') : '—'}</span>
    },
    sortingFn: (a, b) => {
      const first = (a.original.programCodes ?? []).length
      const second = (b.original.programCodes ?? []).length
      return first - second
    },
  },
  {
    accessorKey: "courses",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Courses
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const courses = row.original.courses ?? []
      // Display course names instead of just count
      const courseNames = courses.map((course: any) => 
        typeof course === 'object' ? course.courseName || course.courseCode : course
      ).filter(Boolean)
      return <span>{courseNames.length > 0 ? courseNames.join(', ') : '—'}</span>
    },
    sortingFn: (a, b) => {
      const first = (a.original.courses ?? []).length
      const second = (b.original.courses ?? []).length
      return first - second
    },
  },
  {
    accessorKey: "faculty",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Faculty
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const faculty = row.original.faculty ?? []
      // Display faculty names instead of just count
      const facultyNames = faculty.map((fac: any) => 
        typeof fac === 'object' ? fac.name : fac
      ).filter(Boolean)
      return <span>{facultyNames.length > 0 ? facultyNames.join(', ') : '—'}</span>
    },
    sortingFn: (a, b) => {
      const first = (a.original.faculty ?? []).length
      const second = (b.original.faculty ?? []).length
      return first - second
    },
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Updated
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const value = row.getValue<string>("updatedAt")
      const formatted = value ? new Date(value).toLocaleString() : "—"
      return <span>{formatted}</span>
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const timetable = row.original
      const id = normalizeId(timetable._id)

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(id)}>
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <Link href={`/dashboard/weekly-timetable/${id}`}>
              <DropdownMenuItem>Edit</DropdownMenuItem>
            </Link>
            <Link href={`/dashboard/weekly-timetable/${id}/download`}>
              <DropdownMenuItem>Download</DropdownMenuItem>
            </Link>
            <DropdownMenuItem
              className="text-red-500 focus:bg-red-500 focus:text-white"
              onClick={() => handleDelete(id)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

// export type { ClassTimetableRow }

