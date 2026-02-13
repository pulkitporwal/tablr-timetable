"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { PermissionGuard } from "@/components/permission-guard"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ChevronDown, X } from "lucide-react"
import LoadingComponent from "@/components/ui/loading"
import { Checkbox } from "@/components/ui/checkbox"
import { Course } from "@/types"

type FormState = {
  name: string
  email: string
  password: string
  phone: string
  designation: string
  role: "faculty" | "teacher" | "hoi"
}

const defaultFormState: FormState = {
  name: "",
  email: "",
  password: "",
  phone: "",
  designation: "",
  role: "faculty",
}

const roleOptions: FormState["role"][] = ["faculty", "teacher", "hoi"]

const FacultyFormPage = () => {
  const params = useParams()
  const router = useRouter()
  const facultyId = params.id as string
  const isCreateMode = facultyId === "create"

  const [formData, setFormData] = useState<FormState>(defaultFormState)
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(!isCreateMode)
  const [status, setStatus] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  })
  const [courses, setCourses] = useState<Course[]>([])
  const [coursesLoading, setCoursesLoading] = useState(isCreateMode)
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([])

  const permission = useMemo(
    () => (isCreateMode ? ["faculty.create"] : ["faculty.update"]),
    [isCreateMode]
  )

  useEffect(() => {
    if (!isCreateMode) {
      const fetchFaculty = async () => {
        try {
          setInitialLoading(true)
          const response = await fetch(`/api/faculty/${facultyId}`)
          const data = await response.json()

          if (!data.success || !data.data) {
            setStatus({ type: "error", text: data.msg || data.message || "Failed to load faculty member" })
            return
          }

          setFormData({
            name: data.data.name ?? "",
            email: data.data.email ?? "",
            password: "",
            phone: data.data.phone ?? "",
            designation: data.data.designation ?? "",
            role: data.data.role ?? "faculty",
          })
        } catch (error) {
          setStatus({ type: "error", text: "Failed to load faculty member" })
        } finally {
          setInitialLoading(false)
        }
      }

      fetchFaculty()
    } else {
      setInitialLoading(false)
      const fetchUnassignedCourses = async () => {
        try {
          setCoursesLoading(true)
          const response = await fetch(`/api/courses?unassigned=true`)
          const data = await response.json()

          if (data.success && Array.isArray(data.data)) {
            setCourses(data.data)
          }
        } catch (error) {
          // silently ignore
        } finally {
          setCoursesLoading(false)
        }
      }
      fetchUnassignedCourses()
    }
  }, [facultyId, isCreateMode])

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const validateForm = (): string | null => {
    if (!formData.name.trim()) return "Name is required"
    if (!formData.email.trim()) return "Email is required"
    if (isCreateMode && !formData.password.trim()) return "Password is required for new faculty"
    if (formData.password && formData.password.length < 6) return "Password must be at least 6 characters"
    return null
  }

  const handleSubmit = async () => {
    const validationError = validateForm()
    if (validationError) {
      setStatus({ type: "error", text: validationError })
      return
    }

    setLoading(true)
    setStatus({ type: "", text: "" })

    try {
      const method = isCreateMode ? "POST" : "PUT"
      const endpoint = isCreateMode ? "/api/faculty" : `/api/faculty/${facultyId}`

      const payload: Record<string, any> = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        designation: formData.designation.trim() || undefined,
        role: formData.role,
      }
      if (isCreateMode && selectedCourseIds.length) {
        payload.courseIds = selectedCourseIds
      }

      if (formData.password.trim()) {
        payload.password = formData.password.trim()
      }

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!data.success) {
        setStatus({ type: "error", text: data.msg || data.message || "Unable to save faculty member" })
        return
      }

      setStatus({ type: "success", text: data.msg || "Faculty member saved" })
      router.push("/dashboard/faculty")
    } catch (error) {
      setStatus({
        type: "error",
        text: isCreateMode ? "Unable to create faculty member" : "Unable to update faculty member",
      })
    } finally {
      setLoading(false)
    }
  }

  const renderStatus = (message: typeof status) => {
    if (!message.text) return null
    const isSuccess = message.type === "success"

    return (
      <Alert className={isSuccess ? "border-green-600 bg-green-50" : "border-red-600 bg-red-50"}>
        <AlertDescription className={isSuccess ? "text-green-800" : "text-red-800"}>
          {message.text}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <PermissionGuard requiredPermissions={permission}>
      <div className="max-w-full mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-neutral-900">
            {isCreateMode ? "Add Faculty" : "Update Faculty"}
          </h1>
          <p className="text-neutral-600">
            {isCreateMode ? "Create a new faculty profile" : "Modify an existing faculty member"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isCreateMode ? "New Faculty" : "Edit Faculty"}</CardTitle>
            <CardDescription>
              {isCreateMode ? "Enter faculty information" : "Update the selected faculty member"}
            </CardDescription>
          </CardHeader>
        <CardContent>
          {initialLoading ? (
            <div className="py-12 flex justify-center">
              <LoadingComponent size="8" />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Dr. Jane Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="jane@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+1 555 123 4567"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      placeholder="Associate Professor"
                    />
                  </div>
                  <div className="w-full space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, role: value as FormState["role"] }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent className="w-full">
                        {roleOptions.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">{isCreateMode ? "Password" : "Password (optional)"}</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder={isCreateMode ? "Enter password" : "Leave blank to keep current password"}
                    />
                    {!isCreateMode && (
                      <p className="text-xs text-neutral-500">Fill only if you want to reset the password.</p>
                    )}
                </div>
              </div>

              {isCreateMode && (
                <div className="space-y-3">
                  <Label>Assign Courses (unassigned only)</Label>
                  <CourseComboBox
                    courses={courses}
                    selectedIds={selectedCourseIds}
                    disabled={coursesLoading}
                    onChange={setSelectedCourseIds}
                  />
                </div>
              )}

              {renderStatus(status)}

                <Button className="w-full" onClick={handleSubmit} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : isCreateMode ? (
                    "Create Faculty"
                  ) : (
                    "Update Faculty"
                  )}
                </Button>
              </div>
            )}
        </CardContent>
      </Card>
    </div>
    </PermissionGuard>
  )
}

export default FacultyFormPage

type CourseComboBoxProps = {
  courses: Course[]
  selectedIds: string[]
  disabled?: boolean
  onChange: (ids: string[]) => void
}

const normalizeCourseId = (value: Course["_id"] | string | undefined | null) => {
  if (!value) return ""
  if (typeof value === "string") return value
  return value.toString()
}

const CourseComboBox = ({ courses, selectedIds, disabled, onChange }: CourseComboBoxProps) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const filteredCourses = useMemo(() => {
    if (!query.trim()) return courses
    const lower = query.toLowerCase()
    return courses.filter((course) => {
      const name = course.courseName?.toLowerCase() ?? ""
      const code = course.courseCode?.toLowerCase() ?? ""
      return name.includes(lower) || code.includes(lower)
    })
  }, [courses, query])

  const selectedCourseDetails = useMemo(() => {
    const lookup = new Set(selectedIds)
    return courses.filter((course) => lookup.has(normalizeCourseId(course._id)))
  }, [courses, selectedIds])

  const toggleCourse = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((value) => value !== id))
    } else {
      onChange([...selectedIds, id])
    }
  }

  const summaryLabel = selectedIds.length
    ? `${selectedIds.length} course${selectedIds.length > 1 ? "s" : ""} selected`
    : "Select courses"

  return (
    <div className="relative" ref={containerRef}>
      <Button
        type="button"
        variant="outline"
        className="w-full justify-between"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="truncate">{disabled ? "Loading courses..." : summaryLabel}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </Button>
      {open && (
        <div className="absolute left-0 right-0 z-20 mt-2 rounded-md border border-neutral-200 bg-white shadow-lg">
          <div className="border-b p-3">
            <Input
              placeholder="Search courses"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filteredCourses.length ? (
              filteredCourses.map((course) => {
                const id = normalizeCourseId(course._id)
                const isSelected = selectedIds.includes(id)
                return (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm hover:bg-neutral-50"
                  >
                    <Checkbox checked={isSelected} onCheckedChange={() => toggleCourse(id)} />
                    <div className="flex flex-col">
                      <span className="font-medium text-neutral-900">{course.courseName}</span>
                      <span className="text-xs text-neutral-500">{course.courseCode}</span>
                    </div>
                  </label>
                )
              })
            ) : (
              <p className="p-4 text-sm text-neutral-500">No courses found.</p>
            )}
          </div>
          <div className="flex items-center justify-between border-t p-3">
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange([])}>
              Clear
            </Button>
            <Button type="button" size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      )}
      {selectedCourseDetails.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selectedCourseDetails.map((course) => {
            const id = normalizeCourseId(course._id)
            return (
              <span
                key={id}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs text-neutral-700"
              >
                {course.courseName}
                <button
                  type="button"
                  onClick={() => toggleCourse(id)}
                  className="text-neutral-400 transition-colors hover:text-neutral-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}

