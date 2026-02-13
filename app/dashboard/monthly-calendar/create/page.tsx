"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Plus, X, Calendar, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"

type CalendarEvent = {
  title: string
  date: string
  type: "holiday" | "exam" | "event" | "deadline"
  description?: string
}

const CreateMonthlyCalendarPage = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    month: "",
    year: new Date().getFullYear().toString(),
    description: ""
  })
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [currentEvent, setCurrentEvent] = useState<CalendarEvent>({
    title: "",
    date: "",
    type: "event",
    description: ""
  })

  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" }
  ]

  const eventTypes = [
    { value: "holiday", label: "Holiday" },
    { value: "exam", label: "Exam" },
    { value: "event", label: "Event" },
    { value: "deadline", label: "Deadline" }
  ]

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear + i).map(year => ({
    value: year.toString(),
    label: year.toString()
  }))

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleEventInputChange = (field: keyof CalendarEvent, value: string) => {
    setCurrentEvent(prev => ({ ...prev, [field]: value }))
  }

  const addEvent = () => {
    if (!currentEvent.title || !currentEvent.date || !currentEvent.type) {
      toast.error("Please fill in all event fields")
      return
    }

    setEvents(prev => [...prev, { ...currentEvent }])
    setCurrentEvent({
      title: "",
      date: "",
      type: "event",
      description: ""
    })
    toast.success("Event added")
  }

  const removeEvent = (index: number) => {
    setEvents(prev => prev.filter((_, i) => i !== index))
    toast.success("Event removed")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.month || !formData.year) {
      toast.error("Please fill in all required fields")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/monthly-calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...formData,
          month: parseInt(formData.month),
          year: parseInt(formData.year),
          events
        })
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Calendar created successfully")
        router.push("/dashboard/monthly-calendar")
      } else {
        toast.error(data.msg || "Failed to create calendar")
      }
    } catch (error) {
      console.error("Failed to create calendar", error)
      toast.error("Failed to create calendar")
    } finally {
      setLoading(false)
    }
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

  return (
    <PermissionGuard requiredPermissions={["monthly_calendar.create"]}>
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/dashboard/monthly-calendar" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Calendars
          </Link>
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Create Monthly Calendar</h1>
          <p className="text-neutral-600">Create a new monthly academic calendar with events</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Calendar Details</CardTitle>
              <CardDescription>Basic information about the calendar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Calendar Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="e.g., Academic Calendar 2024"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Optional description"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="month">Month *</Label>
                  <Select value={formData.month} onValueChange={(value) => handleInputChange("month", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select month" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="year">Year *</Label>
                  <Select value={formData.year} onValueChange={(value) => handleInputChange("year", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((year) => (
                        <SelectItem key={year.value} value={year.value}>
                          {year.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Calendar Events
              </CardTitle>
              <CardDescription>Add holidays, exams, events, and deadlines</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="eventTitle">Event Title *</Label>
                  <Input
                    id="eventTitle"
                    value={currentEvent.title}
                    onChange={(e) => handleEventInputChange("title", e.target.value)}
                    placeholder="e.g., Mid-term Exam"
                  />
                </div>
                <div>
                  <Label htmlFor="eventDate">Date *</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={currentEvent.date}
                    onChange={(e) => handleEventInputChange("date", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="eventType">Type *</Label>
                  <Select value={currentEvent.type} onValueChange={(value: any) => handleEventInputChange("type", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {eventTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="eventDescription">Description</Label>
                  <Input
                    id="eventDescription"
                    value={currentEvent.description}
                    onChange={(e) => handleEventInputChange("description", e.target.value)}
                    placeholder="Optional details"
                  />
                </div>
              </div>
              
              <Button type="button" onClick={addEvent} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Event
              </Button>

              {events.length > 0 && (
                <div className="space-y-2">
                  <Label>Scheduled Events ({events.length})</Label>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {events.map((event, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge className={getEventTypeColor(event.type)}>
                            {event.type}
                          </Badge>
                          <div>
                            <div className="font-medium">{event.title}</div>
                            <div className="text-sm text-muted-foreground">{event.date}</div>
                            {event.description && (
                              <div className="text-sm text-muted-foreground">{event.description}</div>
                            )}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeEvent(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading} className="gap-2">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4" />
                  Create Calendar
                </>
              )}
            </Button>
            <Link href="/dashboard/monthly-calendar">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </PermissionGuard>
  )
}

export default CreateMonthlyCalendarPage
