"use client"

import React, { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Edit, ArrowLeft, Download, Share2 } from "lucide-react"
import { toast } from "sonner"
import LoadingComponent from "@/components/ui/loading"

type CalendarEvent = {
  _id: string
  title: string
  date: string
  type: "holiday" | "exam" | "event" | "deadline"
  description?: string
}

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

const MonthlyCalendarViewPage = () => {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const [calendar, setCalendar] = useState<MonthlyCalendar | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const response = await fetch(`/api/monthly-calendar/${id}`)
        const data = await response.json()

        if (data.success && data.data) {
          setCalendar(data.data)
        } else {
          toast.error(data.msg || "Failed to load calendar")
          router.push("/dashboard/monthly-calendar")
        }
      } catch (error) {
        console.error("Failed to load calendar", error)
        toast.error("Failed to load calendar")
        router.push("/dashboard/monthly-calendar")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchCalendar()
    }
  }, [id, router])

  const getMonthName = (month: number) => {
    const months = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"]
    return months[month - 1] || "Unknown"
  }

  const getEventTypeColor = (type: string) => {
    const colors = {
      holiday: "bg-red-100 text-red-800 border-red-300",
      exam: "bg-blue-100 text-blue-800 border-blue-300", 
      event: "bg-green-100 text-green-800 border-green-300",
      deadline: "bg-orange-100 text-orange-800 border-orange-300"
    }
    return colors[type as keyof typeof colors] || "bg-gray-100 text-gray-800 border-gray-300"
  }

  const getEventTypeIcon = (type: string) => {
    const icons = {
      holiday: "🎉",
      exam: "📝",
      event: "📅",
      deadline: "⏰"
    }
    return icons[type as keyof typeof icons] || "📅"
  }

  const groupEventsByType = (events: CalendarEvent[]) => {
    return events.reduce((acc, event) => {
      if (!acc[event.type]) {
        acc[event.type] = []
      }
      acc[event.type].push(event)
      return acc
    }, {} as Record<string, CalendarEvent[]>)
  }

  const sortEventsByDate = (events: CalendarEvent[]) => {
    return events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  const generateCalendarGrid = () => {
    if (!calendar) return []

    const year = calendar.year
    const month = calendar.month
    const firstDay = new Date(year, month - 1, 1)
    const lastDay = new Date(year, month, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const grid = []
    let currentWeek = []

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      currentWeek.push(null)
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
      const dayEvents = calendar.events.filter(event => event.date === dateStr)
      
      currentWeek.push({
        day,
        date: dateStr,
        events: dayEvents
      })

      if (currentWeek.length === 7) {
        grid.push(currentWeek)
        currentWeek = []
      }
    }

    // Add remaining days to the last week
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null)
      }
      grid.push(currentWeek)
    }

    return grid
  }

  const handleExport = () => {
    if (!calendar) return

    const csvContent = [
      ["Date", "Event", "Type", "Description"],
      ...calendar.events.map(event => [
        event.date,
        event.title,
        event.type,
        event.description || ""
      ])
    ].map(row => row.join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${calendar.name.replace(/\s+/g, "_")}_events.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast.success("Calendar exported successfully")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <LoadingComponent size="100px" />
      </div>
    )
  }

  if (!calendar) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Calendar not found</h2>
          <p className="text-muted-foreground mb-4">The calendar you're looking for doesn't exist.</p>
          <Link href="/dashboard/monthly-calendar">
            <Button>Back to Calendars</Button>
          </Link>
        </div>
      </div>
    )
  }

  const calendarGrid = generateCalendarGrid()
  const eventsByType = groupEventsByType(calendar.events)
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <PermissionGuard requiredPermissions={["monthly_calendar.read"]}>
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/dashboard/monthly-calendar" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Calendars
          </Link>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900 mb-2 flex items-center gap-2">
                <Calendar className="w-8 h-8" />
                {calendar.name}
              </h1>
              <p className="text-neutral-600">
                {getMonthName(calendar.month)} {calendar.year}
                {calendar.description && ` - ${calendar.description}`}
              </p>
            </div>
            <div className="flex gap-2">
              <Link href={`/dashboard/monthly-calendar/${calendar._id}/edit`}>
                <Button variant="outline" className="gap-2">
                  <Edit className="w-4 h-4" />
                  Edit
                </Button>
              </Link>
              <Button variant="outline" onClick={handleExport} className="gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Calendar Grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Calendar View</CardTitle>
                <CardDescription>Monthly calendar with all events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Week day headers */}
                  <div className="grid grid-cols-7 gap-1">
                    {weekDays.map((day) => (
                      <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar days */}
                  <div className="space-y-1">
                    {calendarGrid.map((week, weekIndex) => (
                      <div key={weekIndex} className="grid grid-cols-7 gap-1">
                        {week.map((day, dayIndex) => (
                          <div
                            key={dayIndex}
                            className={`min-h-[80px] border rounded-lg p-2 ${
                              day ? "bg-background" : "bg-muted/20"
                            }`}
                          >
                            {day && (
                              <div className="space-y-1">
                                <div className="text-sm font-medium">{day.day}</div>
                                {day.events.length > 0 && (
                                  <div className="space-y-1">
                                    {day.events.slice(0, 2).map((event, eventIndex) => (
                                      <Badge
                                        key={eventIndex}
                                        className={`text-xs ${getEventTypeColor(event.type)}`}
                                      >
                                        {getEventTypeIcon(event.type)} {event.title}
                                      </Badge>
                                    ))}
                                    {day.events.length > 2 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{day.events.length - 2} more
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Events Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Events Summary</CardTitle>
                <CardDescription>Total events: {calendar.events.length}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(eventsByType).map(([type, events]) => (
                  <div key={type} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge className={getEventTypeColor(type)}>
                        {type} ({events.length})
                      </Badge>
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {sortEventsByDate(events).map((event) => (
                        <div key={event._id} className="text-sm p-2 border rounded">
                          <div className="font-medium">{event.title}</div>
                          <div className="text-muted-foreground text-xs">{event.date}</div>
                          {event.description && (
                            <div className="text-muted-foreground text-xs mt-1">{event.description}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{calendar.events.length}</div>
                    <div className="text-sm text-muted-foreground">Total Events</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{Object.keys(eventsByType).length}</div>
                    <div className="text-sm text-muted-foreground">Event Types</div>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  {Object.entries(eventsByType).map(([type, events]) => (
                    <div key={type} className="flex justify-between items-center">
                      <span className="capitalize">{type}</span>
                      <Badge variant="outline">{events.length}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PermissionGuard>
  )
}

export default MonthlyCalendarViewPage
