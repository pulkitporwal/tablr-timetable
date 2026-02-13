"use client"

import React, { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { PermissionGuard } from "@/components/permission-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar, ArrowLeft } from "lucide-react"
import { toast } from "sonner"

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

const EditHolidayPage = () => {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [holiday, setHoliday] = useState<Holiday | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    date: "",
    type: "institutional" as "national" | "state" | "religious" | "institutional",
    description: "",
    location: "",
    isRecurring: false
  })

  const holidayTypes = [
    { value: "national", label: "National Holiday" },
    { value: "state", label: "State Holiday" },
    { value: "religious", label: "Religious Holiday" },
    { value: "institutional", label: "Institutional Holiday" }
  ]

  useEffect(() => {
    const fetchHoliday = async () => {
      try {
        const response = await fetch(`/api/holidays/${id}`)
        const data = await response.json()

        if (data.success && data.data) {
          const holidayData = data.data as Holiday
          setHoliday(holidayData)
          setFormData({
            name: holidayData.name,
            date: holidayData.date,
            type: holidayData.type,
            description: holidayData.description || "",
            location: holidayData.location || "",
            isRecurring: holidayData.isRecurring
          })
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

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.date || !formData.type) {
      toast.error("Please fill in all required fields")
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`/api/holidays/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Holiday updated successfully")
        router.push(`/dashboard/holidays/${id}`)
      } else {
        toast.error(data.msg || "Failed to update holiday")
      }
    } catch (error) {
      console.error("Failed to update holiday", error)
      toast.error("Failed to update holiday")
    } finally {
      setSaving(false)
    }
  }

  const getHolidayTypeDescription = (type: string) => {
    const descriptions = {
      national: "Public holidays observed nationwide",
      state: "Holidays specific to your state/region",
      religious: "Religious festivals and observances",
      institutional: "Custom holidays for your institution"
    }
    return descriptions[type as keyof typeof descriptions] || ""
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <PermissionGuard requiredPermissions={["holidays.update"]}>
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-6">
          <Link href={`/dashboard/holidays/${id}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Holiday
          </Link>
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Edit Holiday</h1>
          <p className="text-neutral-600">Update holiday information</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Holiday Details
              </CardTitle>
              <CardDescription>Basic information about the holiday</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Holiday Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="e.g., Independence Day, Diwali, Spring Break"
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Holiday Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange("date", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="type">Holiday Type *</Label>
                  <Select value={formData.type} onValueChange={(value: any) => handleInputChange("type", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select holiday type" />
                    </SelectTrigger>
                    <SelectContent>
                      {holidayTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.type && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {getHolidayTypeDescription(formData.type)}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Optional description of the holiday"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  placeholder="e.g., All campuses, Main campus only"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isRecurring"
                  checked={formData.isRecurring}
                  onCheckedChange={(checked) => handleInputChange("isRecurring", checked as boolean)}
                />
                <Label htmlFor="isRecurring" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  This holiday recurs annually
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Enable this option if the holiday occurs on the same date every year (e.g., Independence Day, Christmas)
              </p>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button type="submit" disabled={saving} className="gap-2">
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4" />
                  Update Holiday
                </>
              )}
            </Button>
            <Link href={`/dashboard/holidays/${id}`}>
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

export default EditHolidayPage
