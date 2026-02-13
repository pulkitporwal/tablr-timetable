"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Course } from "@/types"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"

type ProgramDisplay = {
  _id?: string
  programName?: string
  programCode?: string
}

type FacultyDisplay = {
  _id?: string
  name?: string
  email?: string
  designation?: string
}

export type CourseWithRelations = Course & {
  programs?: ProgramDisplay[]
  program?: ProgramDisplay
  faculty?: FacultyDisplay[]
}

const normalizeId = (value: ProgramDisplay["_id"] | FacultyDisplay["_id"]) => {
  if (!value) return ""
  if (typeof value === "string") return value
  return (value as string)?.toString()
}

const getProgramList = (course: CourseWithRelations): ProgramDisplay[] => {
  if (Array.isArray(course.programs) && course.programs.length) {
    return course.programs
  }
  return course.program ? [course.program] : []
}

const getFacultyList = (course: CourseWithRelations): FacultyDisplay[] => {
  if (!Array.isArray(course.faculty)) return []
  return course.faculty
}

const handleDelete = async (courseId?: string | null) => {
  if (!courseId) return

  const confirmed = window.confirm("Are you sure you want to delete this course?")
  if (!confirmed) return

  try {
    const response = await fetch(`/api/courses/${courseId}`, {
      method: "DELETE",
    })
    const data = await response.json()

    if (data.success) {
      window.location.reload()
    } else {
      alert(data.msg || "Failed to delete course")
    }
  } catch (error) {
    console.error("Failed to delete course", error)
    alert("Failed to delete course")
  }
}

export const columns: ColumnDef<CourseWithRelations>[] = [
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
    accessorKey: "courseCode",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Course Code
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "courseName",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Course Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    id: "programs",
    header: "Programs",
    cell: ({ row }) => {
      const programs = getProgramList(row.original)

      if (!programs.length) {
        return <span>—</span>
      }

      return (
        <div className="flex flex-wrap gap-1">
          {programs.slice(0, 2).map(program => (
            <span
              key={normalizeId(program._id)}
              className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-800"
            >
              {program.programName || "—"}
              {program.programCode ? ` (${program.programCode})` : ""}
            </span>
          ))}
          {programs.length > 2 && (
            <span className="text-xs text-neutral-500">+{programs.length - 2} more</span>
          )}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    id: "faculty",
    header: "Faculty",
    cell: ({ row }) => {
      const faculty = getFacultyList(row.original)

      if (!faculty.length) {
        return <span className="text-neutral-500">Unassigned</span>
      }

      return (
        <div className="flex flex-wrap gap-1">
          {faculty.slice(0, 2).map((member) => (
            <span
              key={normalizeId(member._id)}
              className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-900"
            >
              {member.name || member.email || "Faculty"}
            </span>
          ))}
          {faculty.length > 2 && (
            <span className="text-xs text-neutral-500">+{faculty.length - 2} more</span>
          )}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: "classesType",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Class Type
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const type = row.getValue<string>("classesType")
      return <span className="capitalize">{type}</span>
    },
  },
  {
    accessorKey: "credits",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Credits
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "classesCount",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Classes / Week
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Updated At
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const formattedDateAndTime = new Date(row.getValue("updatedAt")).toLocaleString()
      return <div>{formattedDateAndTime}</div>
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const course = row.original
      const courseId =
        typeof course._id === "string" ? course._id : course._id?.toString()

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
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(course.courseCode)}>
              Copy Code
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <Link href={`/dashboard/courses/${courseId}`}>
              <DropdownMenuItem>Edit</DropdownMenuItem>
            </Link>
            <DropdownMenuItem
              className="text-red-500 focus:text-white focus:bg-red-500"
              onClick={() => handleDelete(courseId)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
