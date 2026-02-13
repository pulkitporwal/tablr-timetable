"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import LoadingComponent from "@/components/ui/loading"
import { DataTable } from "@/components/ui/data-table"
import { Calendar, Plus, Eye, Edit, Trash2, MapPin } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ColumnDef } from "@tanstack/react-table"

type Holiday = {
  _id: string
  name: string
  date: string
  type: "national" | "state" | "religious" | "institutional"
  description?: string
  location?: string
  isRecurring: boolean
  createdAt: string
  updatedAt: string
}

const HolidaysPage = () => {
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const response = await fetch("/api/holidays")
        const data = await response.json()

        if (data.success && Array.isArray(data.data)) {
          setHolidays(data.data)
        } else {
          toast.error(data.msg || "Failed to load holidays")
        }
      } catch (error) {
        console.error("Failed to load holidays", error)
        toast.error("Failed to load holidays")
      } finally {
        setLoading(false)
      }
    }

    fetchHolidays()
  }, [])

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Delete this holiday? This action cannot be undone.")
    if (!confirmed) return

    try {
      const response = await fetch(`/api/holidays/${id}`, {
        method: "DELETE",
      })
      const data = await response.json()

      if (data.success) {
        setHolidays(prev => prev.filter(holiday => holiday._id !== id))
        toast.success("Holiday deleted successfully")
      } else {
        toast.error(data.msg || "Failed to delete holiday")
      }
    } catch (error) {
      console.error("Failed to delete holiday", error)
      toast.error("Failed to delete holiday")
    }
  }

  const getHolidayTypeColor = (type: string) => {
    const colors = {
      national: "bg-red-100 text-red-800",
      state: "bg-blue-100 text-blue-800", 
      religious: "bg-purple-100 text-purple-800",
      institutional: "bg-green-100 text-green-800"
    }
    return colors[type as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const columns: ColumnDef<Holiday>[] = [
    {
      accessorKey: "name",
      header: "Holiday Name",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.getValue("name")}</div>
          {row.original.description && (
            <div className="text-sm text-muted-foreground">{row.original.description}</div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => formatDate(row.getValue("date")),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => (
        <Badge className={getHolidayTypeColor(row.getValue("type"))}>
          {row.getValue("type")}
        </Badge>
      ),
    },
    {
      accessorKey: "location",
      header: "Location",
      cell: ({ row }) => {                                  
        const location = row.getValue("location") as string
        return location ? (
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {location}
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        )
      },
    },
    {
      accessorKey: "isRecurring",
      header: "Recurring",
      cell: ({ row }) => (
        <Badge variant={row.getValue("isRecurring") ? "default" : "outline"}>
          {row.getValue("isRecurring") ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const holiday = row.original

        return (
          <div className="flex gap-2">
            <Link href={`/dashboard/holidays/${holiday._id}`}>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4" />
              </Button>
            </Link>
            <Link href={`/dashboard/holidays/${holiday._id}/edit`}>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4" />
              </Button>
            </Link>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleDelete(holiday._id)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )
      },
    },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <LoadingComponent size="100px" />
      </div>
    )
  }

  return (
    <PermissionGuard requiredPermissions={["holidays.read"]}>
      <div>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Holiday Management</h1>
            <p className="text-neutral-600">Manage institutional holidays and events</p>
          </div>
          <Link href="/dashboard/holidays/create">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Holiday
            </Button>
          </Link>
        </div>
        <Separator />
        
        <div className="mt-8">
          {holidays.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No holidays found</h3>
                <p className="text-muted-foreground mb-4">Add your first holiday to get started</p>
                <Link href="/dashboard/holidays/create">
                  <Button>Add Holiday</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <DataTable
              columns={columns}
              data={holidays}
              searchableColumns={["name", "description", "location"]}
              selectKeysAndValues={{
                type: ["national", "state", "religious", "institutional"],
                isRecurring: ["true", "false"]
              }}
              bulkOptions={[
                {
                  option: "delete",
                  buttonLabel: "Delete Selected",
                  onBulkAction: async (rows) => {
                    const selected = rows as Holiday[]
                    if (!selected.length) return
                    
                    const confirmed = window.confirm(`Delete ${selected.length} holiday${selected.length > 1 ? "s" : ""}? This action cannot be undone.`)
                    if (!confirmed) return
                    
                    try {
                      const deletePromises = selected.map(holiday => 
                        fetch(`/api/holidays/${holiday._id}`, { method: "DELETE" })
                      )
                      const responses = await Promise.all(deletePromises)
                      const allSuccessful = responses.every(res => res.ok)
                      
                      if (allSuccessful) {
                        setHolidays(prev => prev.filter(holiday => 
                          !selected.some(selected => selected._id === holiday._id)
                        ))
                        toast.success(`Deleted ${selected.length} holiday${selected.length > 1 ? "s" : ""}`)
                      } else {
                        toast.error("Failed to delete some holidays")
                      }
                    } catch (error) {
                      console.error("Failed to delete holidays", error)
                      toast.error("Failed to delete selected holidays")
                    }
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

export default HolidaysPage
