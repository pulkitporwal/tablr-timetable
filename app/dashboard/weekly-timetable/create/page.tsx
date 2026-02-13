"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { PermissionGuard } from "@/components/permission-guard"
import LoadingComponent from "@/components/ui/loading"
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Calendar,
  Clock,
  BookOpen,
  Users,
  GraduationCap,
  CheckCircle,
  ArrowRight,
  X,
  Search,
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type WorkingDay = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday"

interface TimeSlot {
  _id: string
  label: string
  isFree: boolean
  durationMinutes: number
  order: number
}

interface Program {
  _id: string
  programCode: string
  programName: string
  semester: string
  section: string
}

interface Course {
  _id: string
  courseCode: string
  courseName: string
  programs: string[]
  classesType: "lecture" | "tutorial" | "lab"
}

interface Faculty {
  _id: string
  name: string
  email: string
  designation?: string
}

type ReservedSlot = {
  day: WorkingDay
  timeslotId: string
  programId?: string // "all" for all programs, or specific program ID
  courseId?: string // Optional: manually assigned course
}

const CreateTimetablePage = () => {
  const router = useRouter()
  const [currentStage, setCurrentStage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Stage 1: Basic Details
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  // Stage 2: Working Days & Timeslots
  const [availableTimeslots, setAvailableTimeslots] = useState<TimeSlot[]>([])
  const [selectedWorkingDays, setSelectedWorkingDays] = useState<WorkingDay[]>([])
  const [selectedTimeslotIds, setSelectedTimeslotIds] = useState<string[]>([])

  // Stage 3: Reserve Slots (for days, not times)
  const [reservedSlots, setReservedSlots] = useState<ReservedSlot[]>([])
  const [reserveMode, setReserveMode] = useState<"all" | "specific">("all")
  const [selectedReserveProgram, setSelectedReserveProgram] = useState<string>("all")

  // Stage 3: Programs
  const [availablePrograms, setAvailablePrograms] = useState<Program[]>([])
  const [selectedProgramIds, setSelectedProgramIds] = useState<string[]>([])
  const [programSearchQuery, setProgramSearchQuery] = useState("")

  // Stage 5: Courses (auto-populated based on programs)
  const [availableCourses, setAvailableCourses] = useState<Course[]>([])
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([])
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([])
  const [courseSearchQuery, setCourseSearchQuery] = useState("")

  // Stage 6: Faculty
  const [availableFaculty, setAvailableFaculty] = useState<Faculty[]>([])
  const [selectedFacultyIds, setSelectedFacultyIds] = useState<string[]>([])
  const [facultySearchQuery, setFacultySearchQuery] = useState("")
  
  // Stage 2: Timeslot search
  const [timeslotSearchQuery, setTimeslotSearchQuery] = useState("")

  const workingDayOptions: WorkingDay[] = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ]

  // Fetch timeslots
  useEffect(() => {
    const fetchTimeslots = async () => {
      try {
        const res = await fetch("/api/timeslot")
        const data = await res.json()
        if (data.success) {
          setAvailableTimeslots(data.data)
        }
      } catch (error) {
        console.error("Failed to fetch timeslots:", error)
      }
    }
    fetchTimeslots()
  }, [])

  // Fetch programs
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const res = await fetch("/api/programs")
        const data = await res.json()
        if (data.success) {
          setAvailablePrograms(data.data)
        }
      } catch (error) {
        console.error("Failed to fetch programs:", error)
      }
    }
    fetchPrograms()
  }, [])

  // Fetch courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch("/api/courses")
        const data = await res.json()
        if (data.success) {
          setAvailableCourses(data.data)
        }
      } catch (error) {
        console.error("Failed to fetch courses:", error)
      }
    }
    fetchCourses()
  }, [])

  // Filter courses based on selected programs
  useEffect(() => {
    if (selectedProgramIds.length > 0) {
      const filtered = availableCourses.filter((course) => {
        const courseProgramIds = course.programs.map((p: any) =>
          typeof p === "string" ? p : p._id?.toString() || p.toString()
        )
        return selectedProgramIds.some((pid) => courseProgramIds.includes(pid))
      })
      setFilteredCourses(filtered)
      // Auto-select all filtered courses
      setSelectedCourseIds(filtered.map((c) => c._id))
    } else {
      setFilteredCourses([])
      setSelectedCourseIds([])
    }
  }, [selectedProgramIds, availableCourses])

  // Fetch faculty
  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const res = await fetch("/api/faculty")
        const data = await res.json()
        if (data.success) {
          setAvailableFaculty(data.data)
        }
      } catch (error) {
        console.error("Failed to fetch faculty:", error)
      }
    }
    fetchFaculty()
  }, [])

  const handleWorkingDayToggle = (day: WorkingDay) => {
    setSelectedWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )
  }

  const handleTimeslotToggle = (timeslotId: string) => {
    setSelectedTimeslotIds((prev) =>
      prev.includes(timeslotId) ? prev.filter((id) => id !== timeslotId) : [...prev, timeslotId]
    )
  }

  const handleReserveSlot = (day: WorkingDay, timeslotId: string, programId?: string) => {
    // Check if this is a free slot - don't allow reservation
    const timeslot = availableTimeslots.find((ts) => ts._id === timeslotId)
    if (timeslot?.isFree) {
      toast.error("Free slots cannot be reserved")
      return
    }

    const targetProgramId = programId || (selectedReserveProgram === "all" ? "all" : selectedReserveProgram)
    
    setReservedSlots((prev) => {
      // Check if a reservation already exists for this exact combination
      const exists = prev.some(
        (slot) =>
          slot.day === day &&
          slot.timeslotId === timeslotId &&
          slot.programId === targetProgramId
      )
      
      if (exists) {
        // Remove the reservation
        return prev.filter(
          (slot) =>
            !(
              slot.day === day &&
              slot.timeslotId === timeslotId &&
              slot.programId === targetProgramId
            )
        )
      }
      
      // Add new reservation
      return [...prev, { day, timeslotId, programId: targetProgramId }]
    })
  }

  const isSlotReserved = (day: WorkingDay, timeslotId: string, programId?: string) => {
    if (programId && programId !== "all") {
      return reservedSlots.some(
        (slot) =>
          slot.day === day &&
          slot.timeslotId === timeslotId &&
          (slot.programId === programId || slot.programId === "all")
      )
    }
    return reservedSlots.some(
      (slot) => slot.day === day && slot.timeslotId === timeslotId && (slot.programId === "all" || !slot.programId)
    )
  }

  const handleCourseToggle = (courseId: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    )
  }

  const handleSelectAllCourses = () => {
    setSelectedCourseIds(filteredCourses.map((c) => c._id))
  }

  const handleClearCourses = () => {
    setSelectedCourseIds([])
  }

  const handleSelectAllWorkingDays = () => {
    setSelectedWorkingDays(workingDayOptions)
  }

  const handleClearWorkingDays = () => {
    setSelectedWorkingDays([])
  }

  const handleSelectAllTimeslots = () => {
    setSelectedTimeslotIds(availableTimeslots.map((ts) => ts._id))
  }

  const handleClearTimeslots = () => {
    setSelectedTimeslotIds([])
  }

  const handleSelectAllPrograms = () => {
    setSelectedProgramIds(availablePrograms.map((p) => p._id))
  }

  const handleClearPrograms = () => {
    setSelectedProgramIds([])
  }

  const handleSelectAllFaculty = () => {
    setSelectedFacultyIds(availableFaculty.map((f) => f._id))
  }

  const handleClearFaculty = () => {
    setSelectedFacultyIds([])
  }

  const handleProgramToggle = (programId: string) => {
    setSelectedProgramIds((prev) =>
      prev.includes(programId) ? prev.filter((id) => id !== programId) : [...prev, programId]
    )
  }

  const handleFacultyToggle = (facultyId: string) => {
    setSelectedFacultyIds((prev) =>
      prev.includes(facultyId) ? prev.filter((id) => id !== facultyId) : [...prev, facultyId]
    )
  }

  const validateStage = (stage: number): boolean => {
    switch (stage) {
      case 1:
        if (!name.trim()) {
          toast.error("Please enter a timetable name")
          return false
        }
        return true
      case 2:
        if (selectedWorkingDays.length === 0) {
          toast.error("Please select at least one working day")
          return false
        }
        if (selectedTimeslotIds.length === 0) {
          toast.error("Please select at least one timeslot")
          return false
        }
        return true
      case 3:
        if (selectedProgramIds.length === 0) {
          toast.error("Please select at least one program")
          return false
        }
        return true
      case 4:
        // Stage 4 (Reserve Slots) is optional
        return true
      case 5:
        if (selectedCourseIds.length === 0) {
          toast.error("Please select at least one course")
          return false
        }
        return true
      case 6:
        if (selectedFacultyIds.length === 0) {
          toast.error("Please select at least one faculty member")
          return false
        }
        return true
      default:
        return true
    }
  }

  const handleNext = () => {
    if (validateStage(currentStage)) {
      setCurrentStage((prev) => Math.min(prev + 1, 7))
    }
  }

  const handleBack = () => {
    setCurrentStage((prev) => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    if (!validateStage(6)) return

    setSubmitting(true)
    try {
      const response = await fetch("/api/weekly-timetable", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          workingDays: selectedWorkingDays,
          timeslotIds: selectedTimeslotIds,
          programIds: selectedProgramIds,
          courseIds: selectedCourseIds,
          facultyIds: selectedFacultyIds,
          reservedSlots: reservedSlots.map((rs) => ({
            day: rs.day,
            timeslotId: rs.timeslotId,
            programId: rs.programId || "all",
            courseId: rs.courseId,
          })),
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Timetable created successfully!")
        setCurrentStage(7)
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push(`/dashboard/weekly-timetable/${data.data._id}/details`)
        }, 2000)
      } else {
        toast.error(data.msg || "Failed to create timetable")
      }
    } catch (error) {
      console.error("Failed to create timetable:", error)
      toast.error("Failed to create timetable")
    } finally {
      setSubmitting(false)
    }
  }

  const renderStage = () => {
    switch (currentStage) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">
                Timetable Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="e.g., Fall 2024 Semester Timetable"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                className="flex min-h-[100px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-black placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                placeholder="Enter a brief description of this timetable..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-semibold">
                  Select Working Days <span className="text-red-500">*</span>
                </Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAllWorkingDays}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearWorkingDays}
                  >
                    Clear
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {workingDayOptions.map((day) => (
                  <div
                    key={day}
                    className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-zinc-50 cursor-pointer"
                    onClick={() => handleWorkingDayToggle(day)}
                  >
                    <Checkbox
                      checked={selectedWorkingDays.includes(day)}
                      onCheckedChange={() => handleWorkingDayToggle(day)}
                    />
                    <Label className="cursor-pointer flex-1">{day}</Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-semibold">
                  Select Timeslots <span className="text-red-500">*</span>
                </Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAllTimeslots}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearTimeslots}
                  >
                    Clear
                  </Button>
                </div>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 w-4 h-4" />
                <Input
                  placeholder="Search timeslots..."
                  value={timeslotSearchQuery}
                  onChange={(e) => setTimeslotSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {availableTimeslots.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No timeslots available. Please create timeslots first.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {availableTimeslots
                    .filter((ts) =>
                      timeslotSearchQuery === ""
                        ? true
                        : ts.label.toLowerCase().includes(timeslotSearchQuery.toLowerCase())
                    )
                    .sort((a, b) => a.order - b.order)
                    .map((timeslot) => (
                      <div
                        key={timeslot._id}
                        className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedTimeslotIds.includes(timeslot._id)
                            ? "bg-neutral-800 text-white border-neutral-800"
                            : "hover:bg-zinc-50"
                        }`}
                        onClick={() => handleTimeslotToggle(timeslot._id)}
                      >
                        <Checkbox
                          checked={selectedTimeslotIds.includes(timeslot._id)}
                          onCheckedChange={() => handleTimeslotToggle(timeslot._id)}
                        />
                        <div className="flex-1">
                          <Label
                            className={`cursor-pointer font-medium ${
                              selectedTimeslotIds.includes(timeslot._id) ? "text-white" : ""
                            }`}
                          >
                            {timeslot.label}
                          </Label>
                          <p
                            className={`text-xs ${
                              selectedTimeslotIds.includes(timeslot._id)
                                ? "text-blue-100"
                                : "opacity-80"
                            }`}
                          >
                            {timeslot.durationMinutes} min
                            {timeslot.isFree && " • Free slot"}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )

      case 3:
        const filteredPrograms = availablePrograms.filter((program) =>
          programSearchQuery === ""
            ? true
            : program.programCode.toLowerCase().includes(programSearchQuery.toLowerCase()) ||
              program.programName.toLowerCase().includes(programSearchQuery.toLowerCase())
        )

        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <Label className="text-base font-semibold">
                Select Programs <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAllPrograms}
                >
                  Select All
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClearPrograms}
                >
                  Clear
                </Button>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 w-4 h-4" />
              <Input
                placeholder="Search programs..."
                value={programSearchQuery}
                onChange={(e) => setProgramSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {availablePrograms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <GraduationCap className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No programs available. Please create programs first.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredPrograms.map((program) => (
                  <div
                    key={program._id}
                    className={`flex items-start space-x-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedProgramIds.includes(program._id)
                        ? "bg-neutral-800 text-white border-neutral-800"
                        : "hover:bg-zinc-50"
                    }`}
                    onClick={() => handleProgramToggle(program._id)}
                  >
                    <Checkbox
                      checked={selectedProgramIds.includes(program._id)}
                      onCheckedChange={() => handleProgramToggle(program._id)}
                    />
                    <div className="flex-1">
                      <Label
                        className={`cursor-pointer font-semibold ${
                          selectedProgramIds.includes(program._id) ? "text-white" : ""
                        }`}
                      >
                        {program.programCode}
                      </Label>
                      <p
                        className={`text-sm mt-1 ${
                          selectedProgramIds.includes(program._id) ? "text-blue-100" : "opacity-80"
                        }`}
                      >
                        {program.programName}
                      </p>
                      <p
                        className={`text-xs mt-1 ${
                          selectedProgramIds.includes(program._id) ? "text-blue-200" : "opacity-70"
                        }`}
                      >
                        {program.semester} • {program.section}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      case 4:
        const selectedTimeslots = availableTimeslots
          .filter((ts) => selectedTimeslotIds.includes(ts._id))
          .sort((a, b) => a.order - b.order)

        const getReservedSlot = (day: WorkingDay, timeslotId: string, programId?: string) => {
          // If looking for a specific program, find exact match or "all"
          if (programId && programId !== "all") {
            return reservedSlots.find(
              (rs) =>
                rs.day === day &&
                rs.timeslotId === timeslotId &&
                (rs.programId === programId || rs.programId === "all")
            )
          }
          // If looking for "all programs" reservation
          return reservedSlots.find(
            (rs) =>
              rs.day === day &&
              rs.timeslotId === timeslotId &&
              (rs.programId === "all" || !rs.programId)
          )
        }

        const handleAssignCourse = (day: WorkingDay, timeslotId: string, courseId: string | undefined, programId: string) => {
          setReservedSlots((prev) =>
            prev.map((rs) => {
              // Only update the slot that matches this specific program
              if (
                rs.day === day &&
                rs.timeslotId === timeslotId &&
                rs.programId === programId &&
                programId !== "all"
              ) {
                return { ...rs, courseId: courseId || undefined }
              }
              return rs
            })
          )
        }

        const handleRemoveCourse = (day: WorkingDay, timeslotId: string, programId: string) => {
          setReservedSlots((prev) =>
            prev.map((rs) => {
              if (
                rs.day === day &&
                rs.timeslotId === timeslotId &&
                rs.programId === programId &&
                programId !== "all"
              ) {
                return { ...rs, courseId: undefined }
              }
              return rs
            })
          )
        }

        return (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Select a program (or "All Programs") and click on cells to
                reserve slots. Free slots cannot be reserved. You can manually assign courses to
                reserved slots for specific programs.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Label className="text-base font-semibold">Reserve for:</Label>
              <Select value={selectedReserveProgram} onValueChange={setSelectedReserveProgram}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Select program" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Programs</SelectItem>
                  {selectedProgramIds.map((pid) => {
                    const program = availablePrograms.find((p) => p._id === pid)
                    return (
                      <SelectItem key={pid} value={pid}>
                        {program?.programCode} - {program?.programName}
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border border-zinc-200 bg-zinc-100 p-3 text-left font-semibold min-w-[150px]">
                      Time
                    </th>
                    {selectedWorkingDays.map((day) => (
                      <th
                        key={day}
                        className="border border-zinc-200 bg-zinc-100 p-3 text-center font-semibold min-w-[180px]"
                      >
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {selectedTimeslots.map((timeslot) => (
                    <tr key={timeslot._id}>
                      <td className="border border-zinc-200 p-3 font-medium">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {timeslot.label}
                          {timeslot.isFree && (
                            <span className="text-xs text-zinc-500">(Free)</span>
                          )}
                        </div>
                      </td>
                      {selectedWorkingDays.map((day) => {
                        const currentProgramId = selectedReserveProgram
                        const reservedSlot = getReservedSlot(day, timeslot._id, currentProgramId)
                        const isReserved = !!reservedSlot
                        const isFreeSlot = timeslot.isFree
                        const isSpecificProgram = currentProgramId !== "all"
                        
                        // Find the exact reservation for this specific program (not "all")
                        const specificReservation = isSpecificProgram
                          ? reservedSlots.find(
                              (rs) =>
                                rs.day === day &&
                                rs.timeslotId === timeslot._id &&
                                rs.programId === currentProgramId
                            )
                          : null

                        return (
                          <td
                            key={`${day}-${timeslot._id}`}
                            className={`border border-zinc-200 p-2 text-center transition-colors ${
                              isReserved
                                ? "bg-red-50 border-red-300"
                                : isFreeSlot
                                ? "bg-zinc-100 cursor-not-allowed"
                                : "hover:bg-zinc-50"
                            }`}
                          >
                            {isReserved ? (
                              <div className="space-y-2">
                                <div className="flex items-center justify-center gap-1">
                                  <CheckCircle className="w-4 h-4 text-red-600" />
                                  <span className="text-xs text-red-700 font-medium">
                                    Reserved
                                    {reservedSlot.programId &&
                                      reservedSlot.programId !== "all" &&
                                      ` (${availablePrograms.find((p) => p._id === reservedSlot.programId)?.programCode})`}
                                    {reservedSlot.programId === "all" && isSpecificProgram && " (All)"}
                                  </span>
                                </div>
                                {isSpecificProgram && (
                                  <div className="space-y-1">
                                    <Select
                                      value={specificReservation?.courseId || "none"}
                                      onValueChange={(value) => {
                                        const courseId = value === "none" ? undefined : value
                                        // If no specific reservation exists, create one
                                        if (!specificReservation) {
                                          setReservedSlots((prev) => [
                                            ...prev,
                                            { day, timeslotId: timeslot._id, programId: currentProgramId, courseId },
                                          ])
                                        } else {
                                          handleAssignCourse(day, timeslot._id, courseId, currentProgramId)
                                        }
                                      }}
                                    >
                                      <SelectTrigger className="h-8 text-xs">
                                        <SelectValue placeholder="Assign course" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="none">No course</SelectItem>
                                        {filteredCourses.map((course) => (
                                          <SelectItem key={course._id} value={course._id}>
                                            {course.courseCode} - {course.courseName}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {specificReservation?.courseId && (
                                      <div className="text-xs text-red-600 mt-1 font-medium">
                                        Course: {filteredCourses.find((c) => c._id === specificReservation.courseId)?.courseCode}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : isFreeSlot ? (
                              <span className="text-zinc-400 text-sm">Free Slot</span>
                            ) : (
                              <button
                                type="button"
                                className="w-full h-full min-h-[60px] text-zinc-400 text-sm hover:text-zinc-600"
                                onClick={() => handleReserveSlot(day, timeslot._id)}
                              >
                                Available
                              </button>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )

      case 5:
        const filteredCoursesForDisplay = filteredCourses.filter((course) =>
          courseSearchQuery === ""
            ? true
            : course.courseCode.toLowerCase().includes(courseSearchQuery.toLowerCase()) ||
              course.courseName.toLowerCase().includes(courseSearchQuery.toLowerCase())
        )

        return (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800">
                <strong>Courses Found:</strong> Select which courses to include in the timetable.
                All courses are pre-selected by default.
              </p>
            </div>
            <div className="flex items-center justify-between mb-4">
              <Label className="text-base font-semibold">
                Select Courses <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAllCourses}
                >
                  Select All
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClearCourses}
                >
                  Clear
                </Button>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 w-4 h-4" />
              <Input
                placeholder="Search courses..."
                value={courseSearchQuery}
                onChange={(e) => setCourseSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {filteredCourses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No courses found for the selected programs.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredCoursesForDisplay.map((course) => (
                  <div
                    key={course._id}
                    className={`flex items-start space-x-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedCourseIds.includes(course._id)
                        ? "bg-neutral-800 text-white border-neutral-800"
                        : "bg-zinc-50 hover:bg-zinc-100"
                    }`}
                    onClick={() => handleCourseToggle(course._id)}
                  >
                    <Checkbox
                      checked={selectedCourseIds.includes(course._id)}
                      onCheckedChange={() => handleCourseToggle(course._id)}
                    />
                    <div className="flex-1">
                      <Label
                        className={`cursor-pointer font-semibold text-base ${
                          selectedCourseIds.includes(course._id) ? "text-white" : ""
                        }`}
                      >
                        {course.courseCode}
                      </Label>
                      <p
                        className={`text-sm mt-1 ${
                          selectedCourseIds.includes(course._id) ? "text-blue-100" : "text-muted-foreground"
                        }`}
                      >
                        {course.courseName}
                      </p>
                      <span
                        className={`inline-block mt-2 px-2 py-1 text-xs rounded ${
                          selectedCourseIds.includes(course._id)
                            ? "bg-neutral-700 text-white"
                            : "bg-zinc-200"
                        }`}
                      >
                        {course.classesType}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      case 6:
        const filteredFaculty = availableFaculty.filter((faculty) =>
          facultySearchQuery === ""
            ? true
            : faculty.name.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
              faculty.email.toLowerCase().includes(facultySearchQuery.toLowerCase()) ||
              (faculty.designation &&
                faculty.designation.toLowerCase().includes(facultySearchQuery.toLowerCase()))
        )

        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <Label className="text-base font-semibold">
                Select Faculty <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAllFaculty}
                >
                  Select All
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClearFaculty}
                >
                  Clear
                </Button>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 w-4 h-4" />
              <Input
                placeholder="Search faculty..."
                value={facultySearchQuery}
                onChange={(e) => setFacultySearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {availableFaculty.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No faculty available. Please create faculty members first.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredFaculty.map((faculty) => (
                  <div
                    key={faculty._id}
                    className={`flex items-start space-x-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedFacultyIds.includes(faculty._id)
                        ? "bg-neutral-800 text-white border-neutral-800"
                        : "hover:bg-zinc-50"
                    }`}
                    onClick={() => handleFacultyToggle(faculty._id)}
                  >
                    <Checkbox
                      checked={selectedFacultyIds.includes(faculty._id)}
                      onCheckedChange={() => handleFacultyToggle(faculty._id)}
                    />
                    <div className="flex-1">
                      <Label
                        className={`cursor-pointer font-semibold ${
                          selectedFacultyIds.includes(faculty._id) ? "text-white" : ""
                        }`}
                      >
                        {faculty.name}
                      </Label>
                      <p
                        className={`text-sm mt-1 ${
                          selectedFacultyIds.includes(faculty._id) ? "text-blue-100" : "opacity-80"
                        }`}
                      >
                        {faculty.email}
                      </p>
                      {faculty.designation && (
                        <p
                          className={`text-xs mt-1 ${
                            selectedFacultyIds.includes(faculty._id)
                              ? "text-blue-200"
                              : "opacity-70"
                          }`}
                        >
                          {faculty.designation}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      case 7:
        return (
          <div className="space-y-6 text-center py-12">
            <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold">Timetable Created Successfully!</h2>
            <p className="text-muted-foreground">
              Your timetable has been created and you will be redirected to the details page
              shortly...
            </p>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const getStageTitle = () => {
    const titles = {
      1: "Basic Information",
      2: "Working Days & Timeslots",
      3: "Select Programs",
      4: "Reserve Slots",
      5: "Select Courses",
      6: "Select Faculty",
      7: "Success",
    }
    return titles[currentStage as keyof typeof titles] || ""
  }

  const getStageIcon = () => {
    const icons = {
      1: Calendar,
      2: Clock,
      3: GraduationCap,
      4: Calendar,
      5: BookOpen,
      6: Users,
      7: CheckCircle2,
    }
    const Icon = icons[currentStage as keyof typeof icons] || Calendar
    return <Icon className="w-5 h-5" />
  }

  return (
    <PermissionGuard requiredPermissions={["weekly_timetable.create"]}>
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {[1, 2, 3, 4, 5, 6].map((stage) => (
                <div key={stage} className="flex items-center flex-1">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                      currentStage >= stage
                        ? "bg-black text-white border-black"
                        : "bg-white border-zinc-300 text-zinc-400"
                    }`}
                  >
                    {currentStage > stage ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <span className="font-semibold">{stage}</span>
                    )}
                  </div>
                  {stage < 6 && (
                    <div
                      className={`flex-1 h-1 mx-2 transition-colors ${
                        currentStage > stage ? "bg-black" : "bg-zinc-300"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Main Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                {getStageIcon()}
                <div>
                  <CardTitle>Create Timetable - {getStageTitle()}</CardTitle>
                  <CardDescription>
                    Step {currentStage} of 6: {getStageTitle()}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {renderStage()}

              {/* Navigation Buttons */}
              {currentStage < 7 && (
                <div className="flex justify-between mt-8 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    disabled={currentStage === 1}
                    className="gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </Button>
                  {currentStage === 6 ? (
                    <Button onClick={handleSubmit} disabled={submitting} className="gap-2">
                      {submitting ? (
                        <>
                          <LoadingComponent size="14" />
                          Creating...
                        </>
                      ) : (
                        <>
                          Create Timetable
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button onClick={handleNext} className="gap-2">
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PermissionGuard>
  )
}

export default CreateTimetablePage

