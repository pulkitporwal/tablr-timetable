"use client"

import React, { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Edit, ArrowLeft, MapPin, Clock, Globe, Building } from "lucide-react"
import { toast } from "sonner"
import LoadingComponent from "@/components/ui/loading"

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

const HolidayViewPage = () => {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const [holiday, setHoliday] = useState<Holiday | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHoliday = async () => {
      try {
        const response = await fetch(`/api/holidays/${id}`)
        const data = await response.json()

        if (data.success && data.data) {
          setHoliday(data.data)
        } else {
          toast.error(data.msg || "Failed to load holiday")
          router.push("/dashboard/holidays")
        }
      } catch (error) {
        console.error("Failed to load holiday", error)
        toast.error("Failed to load holiday")
        router.push("/dashboard/holidays")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchHoliday()
    }
  }, [id, router])

  const getHolidayTypeColor = (type: string) => {
    const colors = {
      national: "bg-red-100 text-red-800 border-red-300",
      state: "bg-blue-100 text-blue-800 border-blue-300", 
      religious: "bg-purple-100 text-purple-800 border-purple-300",
      institutional: "bg-green-100 text-green-800 border-green-300"
    }
    return colors[type as keyof typeof colors] || "bg-gray-100 text-gray-800 border-gray-300"
  }

  const getHolidayTypeIcon = (type: string) => {
    const icons = {
      national: <Globe className="w-4 h-4" />,
      state: <MapPin className="w-4 h-4" />,
      religious: <Calendar className="w-4 h-4" />,
      institutional: <Building className="w-4 h-4" />
    }
    return icons[type as keyof typeof icons] || <Calendar className="w-4 h-4" />
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getDaysUntilHoliday = (dateString: string) => {
    const holidayDate = new Date(dateString)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    holidayDate.setHours(0, 0, 0, 0)
    
    const diffTime = holidayDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) {
      return `This holiday was ${Math.abs(diffDays)} days ago`
    } else if (diffDays === 0) {
      return "Today!"
    } else if (diffDays === 1) {
      return "Tomorrow"
    } else {
      return `In ${diffDays} days`
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <LoadingComponent size="100px" />
      </div>
    )
  }

  if (!holiday) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Holiday not found</h2>
          <p className="text-muted-foreground mb-4">The holiday you're looking for doesn't exist.</p>
          <Link href="/dashboard/holidays">
            <Button>Back to Holidays</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <PermissionGuard requiredPermissions={["holidays.read"]}>
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/dashboard/holidays" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Holidays
          </Link>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900 mb-2 flex items-center gap-2">
                {getHolidayTypeIcon(holiday.type)}
                {holiday.name}
              </h1>
              <div className="flex items-center gap-4 text-neutral-600">
                <span>{formatDate(holiday.date)}</span>
                <Badge className={getHolidayTypeColor(holiday.type)}>
                  {holiday.type}
                </Badge>
                {holiday.isRecurring && (
                  <Badge variant="outline">Annual</Badge>
                )}
              </div>
            </div>
            <Link href={`/dashboard/holidays/${holiday._id}/edit`}>
              <Button variant="outline" className="gap-2">
                <Edit className="w-4 h-4" />
                Edit Holiday
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Holiday Information</CardTitle>
                <CardDescription>Details about this holiday</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                      <Calendar className="w-4 h-4" />
                      Date
                    </div>
                    <div className="text-lg font-semibold">{formatDate(holiday.date)}</div>
                    <div className="text-sm text-muted-foreground">{getDaysUntilHoliday(holiday.date)}</div>
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                      {getHolidayTypeIcon(holiday.type)}
                      Type
                    </div>
                    <Badge className={getHolidayTypeColor(holiday.type)}>
                      {holiday.type}
                    </Badge>
                    <div className="text-sm text-muted-foreground mt-2 capitalize">
                      {holiday.type} holiday
                    </div>
                  </div>
                </div>

                {holiday.description && (
                  <div>
                    <div className="text-sm font-medium text-muted-foreground mb-2">Description</div>
                    <p className="text-sm">{holiday.description}</p>
                  </div>
                )}

                {holiday.location && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                      <MapPin className="w-4 h-4" />
                      Location
                    </div>
                    <p className="text-sm">{holiday.location}</p>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {holiday.isRecurring ? "Recurring annually" : "One-time holiday"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Type</span>
                    <Badge variant="outline" className="capitalize">{holiday.type}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Recurring</span>
                    <Badge variant={holiday.isRecurring ? "default" : "outline"}>
                      {holiday.isRecurring ? "Yes" : "No"}
                    </Badge>
                  </div>
                  {holiday.location && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Location</span>
                      <span className="text-sm">{holiday.location}</span>
                    </div>
                  )}
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Created</div>
                  <div className="text-sm">
                    {new Date(holiday.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>
                {holiday.updatedAt !== holiday.createdAt && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">Last Updated</div>
                      <div className="text-sm">
                        {new Date(holiday.updatedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href={`/dashboard/holidays/${holiday._id}/edit`}>
                  <Button className="w-full gap-2">
                    <Edit className="w-4 h-4" />
                    Edit Holiday
                  </Button>
                </Link>
                <Button variant="outline" className="w-full gap-2">
                  <Calendar className="w-4 h-4" />
                  Add to Calendar
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PermissionGuard>
  )
}

export default HolidayViewPage
