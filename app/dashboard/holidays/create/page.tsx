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
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { Calendar, MapPin, ArrowLeft } from "lucide-react"
import { toast } from "sonner"

type Holiday = {
  name: string
  date: string
  type: "national" | "state" | "religious" | "institutional"
  description?: string
  location?: string
  isRecurring: boolean
}

const CreateHolidayPage = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Holiday>({
    name: "",
    date: "",
    type: "institutional",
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

  const handleInputChange = (field: keyof Holiday, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.date || !formData.type) {
      toast.error("Please fill in all required fields")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/holidays", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Holiday created successfully")
        router.push("/dashboard/holidays")
      } else {
        toast.error(data.msg || "Failed to create holiday")
      }
    } catch (error) {
      console.error("Failed to create holiday", error)
      toast.error("Failed to create holiday")
    } finally {
      setLoading(false)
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

  return (
    <PermissionGuard requiredPermissions={["holidays.create"]}>
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/dashboard/holidays" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Holidays
          </Link>
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Add Holiday</h1>
          <p className="text-neutral-600">Create a new holiday for your institution</p>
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
            <Button type="submit" disabled={loading} className="gap-2">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4" />
                  Add Holiday
                </>
              )}
            </Button>
            <Link href="/dashboard/holidays">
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

export default CreateHolidayPage
