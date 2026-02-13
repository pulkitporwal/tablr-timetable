"use client"

import React, { useEffect, useMemo, useState } from "react"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import LoadingComponent from "@/components/ui/loading"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { Course, Program, TimeSlot, User } from "@/types"

type FormState = {
  name: string
  description: string
  workingDays: string[]
  timeslotIds: string[]
  programIds: string[]
  courseIds: string[]
  facultyIds: string[]
}

type MultiSelectKeys = keyof Pick<FormState, "workingDays" | "timeslotIds" | "programIds" | "courseIds" | "facultyIds">

const defaultFormState: FormState = {
  name: "",
  description: "",
  workingDays: [],
  timeslotIds: [],
  programIds: [],
  courseIds: [],
  facultyIds: [],
}

const workingDayOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

const normalizeId = (value: any) => {
  if (!value) return ""
  if (typeof value === "string") return value
  if (typeof value === "number") return value.toString()
  if (typeof value === "object" && "_id" in value) {
    return (value as { _id?: string })?._id ?? ""
  }
  if (typeof value === "object" && "toString" in value) {
    return value.toString()
  }
  return ""
}

const ManageWeeklyTimetablePage = () => {
  const params = useParams()
  const timetableId = params.id as string
  const isCreateMode = timetableId === "create"
  const router = useRouter()

  const [formState, setFormState] = useState<FormState>(defaultFormState)
  const [programs, setPrograms] = useState<Program[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [timeslots, setTimeslots] = useState<TimeSlot[]>([])
  const [faculty, setFaculty] = useState<User[]>([])
  const [lookupsLoading, setLookupsLoading] = useState(true)
  const [initialLoading, setInitialLoading] = useState(!isCreateMode)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  })

  const [programQuery, setProgramQuery] = useState("")
  const [courseQuery, setCourseQuery] = useState("")
  const [facultyQuery, setFacultyQuery] = useState("")
  const [timeslotQuery, setTimeslotQuery] = useState("")

  const permission = useMemo(
    () => (isCreateMode ? ["weekly_timetable.create"] : ["weekly_timetable.update"]),
    [isCreateMode]
  )

  useEffect(() => {
    const fetchLookups = async () => {
      try {
        setLookupsLoading(true)
        const responses = await Promise.all([
          fetch("/api/programs"),
          fetch("/api/courses"),
          fetch("/api/timeslot"),
          fetch("/api/faculty"),
        ])

        const [programJson, courseJson, timeslotJson, facultyJson] = await Promise.all(
          responses.map((response) => response.json())
        )

        if (programJson.success && Array.isArray(programJson.data)) {
          setPrograms(programJson.data)
        } else {
          toast.error(programJson.msg || "Unable to load programs")
        }

        if (courseJson.success && Array.isArray(courseJson.data)) {
          setCourses(courseJson.data)
        } else {
          toast.error(courseJson.msg || "Unable to load courses")
        }

        if (timeslotJson.success && Array.isArray(timeslotJson.data)) {
          setTimeslots(timeslotJson.data)
        } else {
          toast.error(timeslotJson.msg || "Unable to load timeslots")
        }

        if (facultyJson.success && Array.isArray(facultyJson.data)) {
          setFaculty(facultyJson.data)
        } else {
          toast.error(facultyJson.message || "Unable to load faculty")
        }
      } catch (error) {
        console.error("Failed to load lookup data", error)
        toast.error("Failed to load supporting data")
      } finally {
        setLookupsLoading(false)
      }
    }

    fetchLookups()
  }, [])

  useEffect(() => {
    if (isCreateMode) {
      setInitialLoading(false)
      return
    }

    const fetchTimetable = async () => {
      try {
        setInitialLoading(true)
        const response = await fetch(`/api/weekly-timetable/${timetableId}`)
        const data = await response.json()

        if (!data.success || !data.data) {
          setStatus({ type: "error", text: data.msg || "Failed to load class timetable" })
          return
        }

        const payload = data.data
        setFormState({
          name: payload.name ?? "",
          description: payload.description ?? "",
          workingDays: Array.isArray(payload.workingDays) ? payload.workingDays : [],
          timeslotIds: Array.isArray(payload.timeslots)
            ? payload.timeslots
                .map((slot: any) => normalizeId(slot?.timeslotId ?? slot))
                .filter((value: string) => Boolean(value))
            : [],
          programIds: Array.isArray(payload.programCodes)
            ? payload.programCodes.map((program: any) => normalizeId(program)).filter(Boolean)
            : [],
          courseIds: Array.isArray(payload.courses)
            ? payload.courses.map((course: any) => normalizeId(course)).filter(Boolean)
            : [],
          facultyIds: Array.isArray(payload.faculty)
            ? payload.faculty.map((member: any) => normalizeId(member)).filter(Boolean)
            : [],
        })
      } catch (error) {
        console.error("Failed to fetch timetable", error)
        setStatus({ type: "error", text: "Failed to load class timetable" })
      } finally {
        setInitialLoading(false)
      }
    }

    fetchTimetable()
  }, [isCreateMode, timetableId])

  const toggleSelection = (key: MultiSelectKeys, value: string) => {
    if (!value) return
    setFormState((prev) => {
      const current = prev[key]
      const exists = current.includes(value)
      const updated = exists ? current.filter((item) => item !== value) : [...current, value]
      return { ...prev, [key]: updated }
    })
  }

  const selectAll = (key: MultiSelectKeys, values: string[]) => {
    setFormState((prev) => ({ ...prev, [key]: values }))
  }

  const clearAll = (key: MultiSelectKeys) => {
    setFormState((prev) => ({ ...prev, [key]: [] }))
  }

  const filteredPrograms = useMemo(() => {
    const query = programQuery.toLowerCase().trim()
    if (!query) return programs
    return programs.filter(
      (program) =>
        program.programName.toLowerCase().includes(query) ||
        program.programCode.toLowerCase().includes(query)
    )
  }, [programQuery, programs])

  const filteredCourses = useMemo(() => {
    const query = courseQuery.toLowerCase().trim()
    if (!query) return courses
    return courses.filter(
      (course) =>
        course.courseName.toLowerCase().includes(query) ||
        course.courseCode.toLowerCase().includes(query)
    )
  }, [courseQuery, courses])

  const filteredFaculty = useMemo(() => {
    const query = facultyQuery.toLowerCase().trim()
    if (!query) return faculty
    return faculty.filter((member) => {
      const nameMatch = member.name?.toLowerCase().includes(query)
      const emailMatch = member.email?.toLowerCase().includes(query)
      const designationMatch = member.designation
        ? member.designation.toLowerCase().includes(query)
        : false
      return Boolean(nameMatch || emailMatch || designationMatch)
    })
  }, [facultyQuery, faculty])

  const filteredTimeslots = useMemo(() => {
    const query = timeslotQuery.toLowerCase().trim()
    if (!query) return timeslots
    return timeslots.filter((slot) => slot.label.toLowerCase().includes(query))
  }, [timeslotQuery, timeslots])

  const validateForm = (): string | null => {
    if (!formState.name.trim()) return "Name is required"
    if (!formState.workingDays.length) return "Select at least one working day"
    if (!formState.timeslotIds.length) return "Select at least one timeslot"
    if (!formState.programIds.length) return "Select at least one program"
    if (!formState.courseIds.length) return "Select at least one course"
    if (!formState.facultyIds.length) return "Select at least one faculty member"
    return null
  }

  const handleSubmit = async () => {
    const validationError = validateForm()
    if (validationError) {
      setStatus({ type: "error", text: validationError })
      return
    }

    setSaving(true)
    setStatus({ type: "", text: "" })

    const payload = {
      name: formState.name.trim(),
      description: formState.description.trim() || undefined,
      workingDays: formState.workingDays,
      timeslotIds: formState.timeslotIds,
      programIds: formState.programIds,
      courseIds: formState.courseIds,
      facultyIds: formState.facultyIds,
    }

    try {
      const method = isCreateMode ? "POST" : "PUT"
      const endpoint = isCreateMode ? "/api/weekly-timetable" : `/api/weekly-timetable/${timetableId}`

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!data.success) {
        setStatus({ type: "error", text: data.msg || "Failed to save class timetable" })
        return
      }

      toast.success(data.msg || "Class timetable saved")
      router.push("/dashboard/weekly-timetable")
    } catch (error) {
      console.error("Failed to save class timetable", error)
      setStatus({
        type: "error",
        text: isCreateMode ? "Unable to create class timetable" : "Unable to update class timetable",
      })
    } finally {
      setSaving(false)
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
      <div className="min-h-screen bg-white p-6 text-neutral-900">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                {isCreateMode ? "Create Class Timetable" : "Update Class Timetable"}
              </h1>
              <p className="text-neutral-600">
                {isCreateMode
                  ? "Choose programs, courses, faculty, and time slots to build a timetable"
                  : "Update timetable details and associations"}
              </p>
            </div>
            <Button variant="outline" onClick={() => router.push("/dashboard/weekly-timetable")}>
              Back to list
            </Button>
          </div>

          {lookupsLoading || initialLoading ? (
            <div className="py-16 flex justify-center">
              <LoadingComponent size="10" />
            </div>
          ) : (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>Provide a name and optional description</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formState.name}
                      onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
                      placeholder="e.g. CSE 2nd Year Timetable"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                      id="description"
                      name="description"
                      value={formState.description}
                      onChange={(event) =>
                        setFormState((prev) => ({ ...prev, description: event.target.value }))
                      }
                      placeholder="Short description of this timetable"
                      className="w-full min-h-[120px] rounded-md border border-neutral-300 p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Working Days & Timeslots</CardTitle>
                  <CardDescription>Select the days and the slots that compose this timetable</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Working Days</Label>
                    <div className="flex flex-wrap gap-2">
                      {workingDayOptions.map((day) => {
                        const isSelected = formState.workingDays.includes(day)
                        return (
                          <Button
                            key={day}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            className={isSelected ? "bg-neutral-900 hover:bg-neutral-800" : ""}
                            onClick={() => toggleSelection("workingDays", day)}
                          >
                            {day}
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Label>Timeslots</Label>
                        <p className="text-sm text-neutral-500">
                          Select all slots that should be available while scheduling
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            selectAll(
                              "timeslotIds",
                              timeslots
                                .map((slot) => normalizeId(slot._id))
                                .filter((value): value is string => Boolean(value))
                            )
                          }
                        >
                          Select All
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => clearAll("timeslotIds")}>
                          Clear
                        </Button>
                      </div>
                    </div>

                    <Input
                      placeholder="Search timeslots"
                      value={timeslotQuery}
                      onChange={(event) => setTimeslotQuery(event.target.value)}
                    />

                    <div className="max-h-64 overflow-y-auto rounded-md border border-neutral-200 divide-y">
                      {filteredTimeslots.length ? (
                        filteredTimeslots.map((slot) => {
                          const id = normalizeId(slot._id)
                          const isChecked = formState.timeslotIds.includes(id)
                          return (
                            <label
                              key={id}
                              className="flex items-center gap-3 px-4 py-3 text-sm cursor-pointer"
                            >
                              <Checkbox checked={isChecked} onCheckedChange={() => toggleSelection("timeslotIds", id)} />
                              <div className="flex flex-col">
                                <span className="font-medium">{slot.label}</span>
                                <span className="text-neutral-500">
                                  {slot.durationMinutes} mins · {slot.isFree ? "Break" : "Teaching"}
                                </span>
                              </div>
                            </label>
                          )
                        })
                      ) : (
                        <p className="p-4 text-sm text-neutral-500">No timeslots found.</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Associations</CardTitle>
                  <CardDescription>Select the programs, courses, and faculty included in this timetable</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="space-y-3">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Label>Programs</Label>
                        <p className="text-sm text-neutral-500">
                          Selected {formState.programIds.length} / {programs.length}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            selectAll(
                              "programIds",
                              programs
                                .map((program) => normalizeId(program._id))
                                .filter((value): value is string => Boolean(value))
                            )
                          }
                        >
                          Select All
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => clearAll("programIds")}>
                          Clear
                        </Button>
                      </div>
                    </div>
                    <Input
                      placeholder="Search programs"
                      value={programQuery}
                      onChange={(event) => setProgramQuery(event.target.value)}
                    />
                    <div className="max-h-64 overflow-y-auto rounded-md border border-neutral-200 divide-y">
                      {filteredPrograms.length ? (
                        filteredPrograms.map((program) => {
                          const id = normalizeId(program._id)
                          const selected = formState.programIds.includes(id)
                          return (
                            <label key={id} className="flex items-center gap-3 px-4 py-3 text-sm cursor-pointer">
                              <Checkbox checked={selected} onCheckedChange={() => toggleSelection("programIds", id)} />
                              <div>
                                <p className="font-medium">{program.programName}</p>
                                <p className="text-neutral-500 text-xs">{program.programCode}</p>
                              </div>
                            </label>
                          )
                        })
                      ) : (
                        <p className="p-4 text-sm text-neutral-500">No programs match your search.</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Label>Courses</Label>
                        <p className="text-sm text-neutral-500">
                          Selected {formState.courseIds.length} / {courses.length}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            selectAll(
                              "courseIds",
                              courses
                                .map((course) => normalizeId(course._id))
                                .filter((value): value is string => Boolean(value))
                            )
                          }
                        >
                          Select All
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => clearAll("courseIds")}>
                          Clear
                        </Button>
                      </div>
                    </div>
                    <Input
                      placeholder="Search courses"
                      value={courseQuery}
                      onChange={(event) => setCourseQuery(event.target.value)}
                    />
                    <div className="max-h-64 overflow-y-auto rounded-md border border-neutral-200 divide-y">
                      {filteredCourses.length ? (
                        filteredCourses.map((course) => {
                          const id = normalizeId(course._id)
                          const selected = formState.courseIds.includes(id)
                          return (
                            <label key={id} className="flex items-center gap-3 px-4 py-3 text-sm cursor-pointer">
                              <Checkbox checked={selected} onCheckedChange={() => toggleSelection("courseIds", id)} />
                              <div>
                                <p className="font-medium">{course.courseName}</p>
                                <p className="text-neutral-500 text-xs">
                                  {course.courseCode} · {course.classesType}
                                </p>
                              </div>
                            </label>
                          )
                        })
                      ) : (
                        <p className="p-4 text-sm text-neutral-500">No courses match your search.</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Label>Faculty</Label>
                        <p className="text-sm text-neutral-500">
                          Selected {formState.facultyIds.length} / {faculty.length}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            selectAll(
                              "facultyIds",
                              faculty
                                .map((member) => normalizeId(member._id))
                                .filter((value): value is string => Boolean(value))
                            )
                          }
                        >
                          Select All
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => clearAll("facultyIds")}>
                          Clear
                        </Button>
                      </div>
                    </div>
                    <Input
                      placeholder="Search faculty"
                      value={facultyQuery}
                      onChange={(event) => setFacultyQuery(event.target.value)}
                    />
                    <div className="max-h-64 overflow-y-auto rounded-md border border-neutral-200 divide-y">
                      {filteredFaculty.length ? (
                        filteredFaculty.map((member) => {
                          const id = normalizeId(member._id)
                          const selected = formState.facultyIds.includes(id)
                          return (
                            <label key={id} className="flex items-center gap-3 px-4 py-3 text-sm cursor-pointer">
                              <Checkbox checked={selected} onCheckedChange={() => toggleSelection("facultyIds", id)} />
                              <div>
                                <p className="font-medium">{member.name}</p>
                                <p className="text-neutral-500 text-xs">
                                  {member.designation || "Faculty"} · {member.email}
                                </p>
                              </div>
                            </label>
                          )
                        })
                      ) : (
                        <p className="p-4 text-sm text-neutral-500">No faculty match your search.</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {renderStatus(status)}

              <div className="flex justify-end">
                <Button onClick={handleSubmit} disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : isCreateMode ? (
                    "Create Timetable"
                  ) : (
                    "Update Timetable"
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PermissionGuard>
  )
}

export default ManageWeeklyTimetablePage

