"use client"

import { TimeSlot } from "@/types"
import { ColumnDef } from "@tanstack/react-table"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"
import Link from "next/link"

const deleteTimeslot = async (id?: string | null) => {
  if (!id) return
  const confirmed = window.confirm("Delete this time slot?")
  if (!confirmed) return

  try {
    const response = await fetch(`/api/timeslot/${id}`, { method: "DELETE" })
    const data = await response.json()

    if (data.success) {
      window.location.reload()
    } else {
      alert(data.msg || "Failed to delete time slot")
    }
  } catch (error) {
    console.error("Failed to delete time slot", error)
    alert("Failed to delete time slot")
  }
}

export const columns: ColumnDef<TimeSlot>[] = [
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
    accessorKey: "label",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Label
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "durationMinutes",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Duration (mins)
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "order",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Order
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "isFree",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Is Break
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const value = row.getValue<boolean>("isFree")
      return (
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            value ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
          }`}
        >
          {value ? "Free" : "Active"}
        </span>
      )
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
      const formatted = new Date(row.getValue("updatedAt")).toLocaleString()
      return <span>{formatted}</span>
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const timeslot = row.original
      const id = typeof timeslot._id === "string" ? timeslot._id : timeslot._id?.toString()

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
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(timeslot.label)}>
              Copy Label
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <Link href={`/dashboard/timeslots/${id ?? ""}`}>
              <DropdownMenuItem>Edit</DropdownMenuItem>
            </Link>
            <DropdownMenuItem
              className="text-red-500 focus:text-white focus:bg-red-500"
              onClick={() => deleteTimeslot(id)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

