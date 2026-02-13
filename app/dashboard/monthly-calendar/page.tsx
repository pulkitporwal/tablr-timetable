"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import LoadingComponent from "@/components/ui/loading"
import { DataTable } from "@/components/ui/data-table"
import { Calendar, Plus, Eye, Edit, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type MonthlyCalendar = {
  _id: string
  name: string
  month: number
  year: number
  description?: string
  events: CalendarEvent[]
  createdAt: string
  updatedAt: string
}

type CalendarEvent = {
  _id: string
  title: string
  date: string
  type: "holiday" | "exam" | "event" | "deadline"
  description?: string
}

const MonthlyCalendarPage = () => {
  const [calendars, setCalendars] = useState<MonthlyCalendar[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCalendars = async () => {
      try {
        const response = await fetch("/api/monthly-calendar")
        const data = await response.json()

        if (data.success && Array.isArray(data.data)) {
          setCalendars(data.data)
        } else {
          toast.error(data.msg || "Failed to load monthly calendars")
        }
      } catch (error) {
        console.error("Failed to load monthly calendars", error)
        toast.error("Failed to load monthly calendars")
      } finally {
        setLoading(false)
      }
    }

    fetchCalendars()
  }, [])

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Delete this calendar? This action cannot be undone.")
    if (!confirmed) return

    try {
      const response = await fetch(`/api/monthly-calendar/${id}`, {
        method: "DELETE",
      })
      const data = await response.json()

      if (data.success) {
        setCalendars(prev => prev.filter(cal => cal._id !== id))
        toast.success("Calendar deleted successfully")
      } else {
        toast.error(data.msg || "Failed to delete calendar")
      }
    } catch (error) {
      console.error("Failed to delete calendar", error)
      toast.error("Failed to delete calendar")
    }
  }

  const getMonthName = (month: number) => {
    const months = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"]
    return months[month - 1] || "Unknown"
  }

  const getEventTypeColor = (type: string) => {
    const colors = {
      holiday: "bg-red-100 text-red-800",
      exam: "bg-blue-100 text-blue-800", 
      event: "bg-green-100 text-green-800",
      deadline: "bg-orange-100 text-orange-800"
    }
    return colors[type as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <LoadingComponent size="100px" />
      </div>
    )
  }

  return (
    <PermissionGuard requiredPermissions={["monthly_calendar.read"]}>
      <div>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Monthly Calendar</h1>
            <p className="text-neutral-600">Manage monthly academic calendars and events</p>
          </div>
          <Link href="/dashboard/monthly-calendar/create">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Create Calendar
            </Button>
          </Link>
        </div>
        <Separator />
        
        <div className="mt-8 grid gap-6">
          {calendars.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No calendars found</h3>
                <p className="text-muted-foreground mb-4">Create your first monthly calendar to get started</p>
                <Link href="/dashboard/monthly-calendar/create">
                  <Button>Create Calendar</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            calendars.map((calendar) => (
              <Card key={calendar._id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        {calendar.name}
                      </CardTitle>
                      <CardDescription>
                        {getMonthName(calendar.month)} {calendar.year}
                        {calendar.description && ` - ${calendar.description}`}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/dashboard/monthly-calendar/${calendar._id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link href={`/dashboard/monthly-calendar/${calendar._id}/edit`}>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDelete(calendar._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Events ({calendar.events.length})</h4>
                      {calendar.events.length === 0 ? (
                        <p className="text-muted-foreground text-sm">No events scheduled</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {calendar.events.slice(0, 5).map((event) => (
                            <Badge key={event._id} className={getEventTypeColor(event.type)}>
                              {event.title}
                            </Badge>
                          ))}
                          {calendar.events.length > 5 && (
                            <Badge variant="outline">
                              +{calendar.events.length - 5} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </PermissionGuard>
  )
}

export default MonthlyCalendarPage
