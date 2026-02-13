"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { PermissionGuard } from "@/components/permission-guard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Upload,
  FileSpreadsheet,
  Plus,
  Loader2,
  Edit2,
  AlertCircle,
  Download,
  ChevronDown,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useParams, useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import LoadingComponent from "@/components/ui/loading";
import { Program, User } from "@/types";

type FormState = {
  courseCode: string;
  courseName: string;
  programIds: string[];
  facultyIds: string[];
  classesType: string;
  credits: string;
  classesCount: string;
};

const defaultFormState: FormState = {
  courseCode: "",
  courseName: "",
  programIds: [],
  facultyIds: [],
  classesType: "",
  credits: "",
  classesCount: "",
};

const classTypes = [
  { label: "Lecture", value: "lecture" },
  { label: "Tutorial", value: "tutorial" },
  { label: "Lab", value: "lab" },
];

const normalizeProgramId = (value: Program["_id"] | string | undefined | null) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.toString();
};

type ProgramIdentifier = Program | { _id?: Program["_id"] | string } | string | null | undefined;

const extractProgramId = (program: ProgramIdentifier) => {
  if (!program) return "";
  if (typeof program === "string") return program;
  if (typeof program === "object" && "_id" in program) {
    return normalizeProgramId(program._id ?? "");
  }
  return "";
};

const normalizeFacultyId = (value: User["_id"] | string | undefined | null) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.toString();
};

type FacultyIdentifier = User | { _id?: User["_id"] | string } | string | null | undefined;

const extractFacultyId = (faculty: FacultyIdentifier) => {
  if (!faculty) return "";
  if (typeof faculty === "string") return faculty;
  if (typeof faculty === "object" && "_id" in faculty) {
    return normalizeFacultyId(faculty._id ?? "");
  }
  return "";
};

type ProgramComboBoxProps = {
  programs: Program[];
  selectedIds: string[];
  disabled?: boolean;
  onChange: (ids: string[]) => void;
};

const ProgramComboBox = ({ programs, selectedIds, disabled, onChange }: ProgramComboBoxProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredPrograms = useMemo(() => {
    if (!query.trim()) return programs;
    const lower = query.toLowerCase();
    return programs.filter((program) => {
      const name = program.programName?.toLowerCase() ?? "";
      const code = program.programCode?.toLowerCase() ?? "";
      return name.includes(lower) || code.includes(lower);
    });
  }, [programs, query]);

  const selectedProgramDetails = useMemo(() => {
    const lookup = new Set(selectedIds);
    return programs.filter((program) => lookup.has(normalizeProgramId(program._id)));
  }, [programs, selectedIds]);

  const toggleProgram = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((value) => value !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const summaryLabel = selectedIds.length
    ? `${selectedIds.length} program${selectedIds.length > 1 ? "s" : ""} selected`
    : "Select programs";

  return (
    <div className="relative" ref={containerRef}>
      <Button
        type="button"
        variant="outline"
        className="w-full justify-between"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="truncate">{disabled ? "Loading programs..." : summaryLabel}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </Button>
      {open && (
        <div className="absolute left-0 right-0 z-20 mt-2 rounded-md border border-neutral-200 bg-white shadow-lg">
          <div className="border-b p-3">
            <Input
              placeholder="Search programs"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filteredPrograms.length ? (
              filteredPrograms.map((program) => {
                const id = normalizeProgramId(program._id);
                const isSelected = selectedIds.includes(id);
                return (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm hover:bg-neutral-50"
                  >
                    <Checkbox checked={isSelected} onCheckedChange={() => toggleProgram(id)} />
                    <div className="flex flex-col">
                      <span className="font-medium text-neutral-900">{program.programName}</span>
                      <span className="text-xs text-neutral-500">{program.programCode}</span>
                    </div>
                  </label>
                );
              })
            ) : (
              <p className="p-4 text-sm text-neutral-500">No programs found.</p>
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
      {selectedProgramDetails.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selectedProgramDetails.map((program) => {
            const id = normalizeProgramId(program._id);
            return (
              <span
                key={id}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs text-neutral-700"
              >
                {program.programName}
                <button
                  type="button"
                  onClick={() => toggleProgram(id)}
                  className="text-neutral-400 transition-colors hover:text-neutral-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

type FacultyComboBoxProps = {
  faculty: User[];
  selectedIds: string[];
  disabled?: boolean;
  onChange: (ids: string[]) => void;
};

const FacultyComboBox = ({ faculty, selectedIds, disabled, onChange }: FacultyComboBoxProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredFaculty = useMemo(() => {
    if (!query.trim()) return faculty;
    const lower = query.toLowerCase();
    return faculty.filter((member) => {
      const name = member.name?.toLowerCase() ?? "";
      const email = member.email?.toLowerCase() ?? "";
      const designation = member.designation?.toLowerCase() ?? "";
      return name.includes(lower) || email.includes(lower) || designation.includes(lower);
    });
  }, [faculty, query]);

  const selectedMembers = useMemo(() => {
    const lookup = new Set(selectedIds);
    return faculty.filter((member) => lookup.has(normalizeFacultyId(member._id)));
  }, [faculty, selectedIds]);

  const toggleFaculty = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((value) => value !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const summaryLabel = selectedIds.length
    ? `${selectedIds.length} faculty selected`
    : "Assign faculty (optional)";

  return (
    <div className="relative" ref={containerRef}>
      <Button
        type="button"
        variant="outline"
        className="w-full justify-between"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="truncate">{disabled ? "Loading faculty..." : summaryLabel}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </Button>
      {open && (
        <div className="absolute left-0 right-0 z-20 mt-2 rounded-md border border-neutral-200 bg-white shadow-lg">
          <div className="border-b p-3">
            <Input
              placeholder="Search faculty"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filteredFaculty.length ? (
              filteredFaculty.map((member) => {
                const id = normalizeFacultyId(member._id);
                const isSelected = selectedIds.includes(id);
                return (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm hover:bg-neutral-50"
                  >
                    <Checkbox checked={isSelected} onCheckedChange={() => toggleFaculty(id)} />
                    <div className="flex flex-col">
                      <span className="font-medium text-neutral-900">{member.name}</span>
                      <span className="text-xs text-neutral-500">{member.email}</span>
                    </div>
                  </label>
                );
              })
            ) : (
              <p className="p-4 text-sm text-neutral-500">No faculty match your search.</p>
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
      {selectedMembers.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selectedMembers.map((member) => {
            const id = normalizeFacultyId(member._id);
            return (
              <span
                key={id}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-blue-50 px-3 py-1 text-xs text-blue-900"
              >
                {member.name}
                <button
                  type="button"
                  onClick={() => toggleFaculty(id)}
                  className="text-blue-500 transition-colors hover:text-blue-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

const CreateOrUpdateCoursePage = () => {
  const params = useParams();
  const courseId = params.id as string;
  const isCreateMode = courseId === "create";
  const router = useRouter();

  const [formData, setFormData] = useState<FormState>(defaultFormState);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [programsLoading, setProgramsLoading] = useState(true);
  const [faculty, setFaculty] = useState<User[]>([]);
  const [facultyLoading, setFacultyLoading] = useState(true);
  const [courseLoading, setCourseLoading] = useState(!isCreateMode);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [bulkMessage, setBulkMessage] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  });
  const [bulkLoading, setBulkLoading] = useState(false);

  const permission = useMemo(
    () => (isCreateMode ? ["courses.create"] : ["courses.update"]),
    [isCreateMode]
  );

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await fetch("/api/programs");
        const data = await response.json();

        if (data.success && Array.isArray(data.data)) {
          setPrograms(data.data);
        }
      } catch (error) {
        console.error("Failed to load programs", error);
      } finally {
        setProgramsLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const response = await fetch("/api/faculty");
        const data = await response.json();

        if (data.success && Array.isArray(data.data)) {
          setFaculty(data.data);
        }
      } catch (error) {
        console.error("Failed to load faculty", error);
      } finally {
        setFacultyLoading(false);
      }
    };

    fetchFaculty();
  }, []);

  useEffect(() => {
    if (!isCreateMode) {
      const fetchCourse = async () => {
        try {
          setCourseLoading(true);
          const response = await fetch(`/api/courses/${courseId}`);
          const data = await response.json();

          if (data.success && data.data) {
            const payload = data.data;
            const derivedProgramIds = (() => {
              if (Array.isArray(payload.programs) && payload.programs.length) {
                return payload.programs
                  .map((program: ProgramIdentifier) => extractProgramId(program))
                  .filter((value: string): value is string => Boolean(value));
              }
              if (payload.program) {
                const fallbackId = extractProgramId(payload.program as ProgramIdentifier);
                return fallbackId ? [fallbackId] : [];
              }
              return [];
            })();
            const derivedFacultyIds = Array.isArray(payload.faculty)
              ? payload.faculty
                  .map((member: FacultyIdentifier) => extractFacultyId(member))
                  .filter((value: string): value is string => Boolean(value))
              : [];
            setFormData({
              courseCode: payload.courseCode ?? "",
              courseName: payload.courseName ?? "",
              programIds: derivedProgramIds,
              facultyIds: derivedFacultyIds,
              classesType: payload.classesType ?? "",
              credits: payload.credits?.toString() ?? "",
              classesCount: payload.classesCount?.toString() ?? "",
            });
          } else {
            setStatus({ type: "error", text: data.msg || "Failed to load course" });
          }
        } catch {
          setStatus({ type: "error", text: "Failed to load course" });
        } finally {
          setCourseLoading(false);
        }
      };

      fetchCourse();
    }
  }, [courseId, isCreateMode]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = (): string | null => {
    if (!formData.courseCode.trim()) return "Course code is required";
    if (!formData.courseName.trim()) return "Course name is required";
    if (!formData.programIds.length) return "Select at least one program";
    if (!formData.classesType) return "Class type is required";
    if (!formData.credits || Number(formData.credits) < 1) return "Credits must be at least 1";
    if (!formData.classesCount || Number(formData.classesCount) < 1)
      return "Classes count must be at least 1";

    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateForm();
    if (validationError) {
      setStatus({ type: "error", text: validationError });
      return;
    }

    setLoading(true);
    setStatus({ type: "", text: "" });

    try {
      const method = isCreateMode ? "POST" : "PUT";
      const endpoint = isCreateMode ? "/api/courses" : `/api/courses/${courseId}`;
      const payload = {
        courseCode: formData.courseCode.trim(),
        courseName: formData.courseName.trim(),
        programs: formData.programIds,
        faculty: formData.facultyIds,
        classesType: formData.classesType,
        credits: Number(formData.credits),
        classesCount: Number(formData.classesCount),
      };

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!data.success) {
        setStatus({ type: "error", text: data.msg || "Unable to save course" });
        return;
      }

      setStatus({ type: "success", text: data.msg || "Course saved successfully" });

      if (isCreateMode) {
        setFormData(defaultFormState);
      }

      router.push("/dashboard/courses");
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        text: isCreateMode ? "Unable to create course" : "Unable to update course",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;

    const ext = selected.name.split(".").pop()?.toLowerCase();
    if (!ext || !["csv", "xlsx", "xls"].includes(ext)) {
      setBulkMessage({
        type: "error",
        text: "Unsupported file type. Please upload CSV or Excel files.",
      });
      return;
    }

    setFile(selected);
    setBulkMessage({ type: "", text: "" });
  };

  const handleBulkUpload = async () => {
    if (!file) {
      setBulkMessage({ type: "error", text: "Please select a file first." });
      return;
    }

    try {
      setBulkLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/courses/bulk", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        setBulkMessage({ type: "error", text: data.msg || "Bulk upload failed" });
        return;
      }

      setBulkMessage({ type: "success", text: "Courses uploaded successfully" });
      setFile(null);
      const input = document.getElementById("file-upload") as HTMLInputElement | null;
      if (input) input.value = "";
    } catch {
      setBulkMessage({ type: "error", text: "Bulk upload failed. Please try again." });
    } finally {
      setBulkLoading(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = `courseCode,courseName,programCodes,classesType,credits,classesCount
CS101,Introduction to Computer Science,"CS-2024|IT-2024",lecture,3,4
MA201,Calculus I,"MATH-2024",lecture,4,3
EN301,English Composition,"ENG-2024|HUM-2024",tutorial,2,2`;

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sample-courses.csv";
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const renderStatus = (message: typeof status) => {
    if (!message.text) return null;
    const isSuccess = message.type === "success";
    return (
      <Alert className={isSuccess ? "border-green-600 bg-green-50" : "border-red-600 bg-red-50"}>
        <AlertCircle className={`h-4 w-4 ${isSuccess ? "text-green-600" : "text-red-600"}`} />
        <AlertDescription className={isSuccess ? "text-green-800" : "text-red-800"}>
          {message.text}
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <PermissionGuard requiredPermissions={permission}>
      <div className="min-h-screen bg-white p-6 text-black">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-semibold">
              {isCreateMode ? "Create Course" : "Update Course"}
            </h1>
            <p className="text-sm">
              {isCreateMode ? "Create individual courses or upload in bulk" : "Update course details"}
            </p>
          </div>

          <Card className="border border-black/10 shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-semibold">
                {isCreateMode ? (
                  <span className="flex gap-3 items-center">
                    <Plus className="w-5 h-5" /> Add Course
                  </span>
                ) : (
                  <span className="flex gap-3 items-center">
                    <Edit2 className="w-5 h-5" /> Update Course
                  </span>
                )}
              </CardTitle>
              <CardDescription>
                {isCreateMode ? "Add a new course to the system" : "Update course information"}
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-4">
              {courseLoading ? (
                <div className="py-10 flex justify-center">
                  <LoadingComponent size="8" />
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="courseCode">Course Code</Label>
                      <Input
                        id="courseCode"
                        name="courseCode"
                        value={formData.courseCode}
                        onChange={handleInputChange}
                        placeholder="CS101"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="courseName">Course Name</Label>
                      <Input
                        id="courseName"
                        name="courseName"
                        value={formData.courseName}
                        onChange={handleInputChange}
                        placeholder="Introduction to Computer Science"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label>Programs</Label>
                      <ProgramComboBox
                        programs={programs}
                        selectedIds={formData.programIds}
                        disabled={programsLoading}
                        onChange={(ids) => setFormData((prev) => ({ ...prev, programIds: ids }))}
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <Label>Faculty</Label>
                      <FacultyComboBox
                        faculty={faculty}
                        selectedIds={formData.facultyIds}
                        disabled={facultyLoading}
                        onChange={(ids) => setFormData((prev) => ({ ...prev, facultyIds: ids }))}
                      />
                      <p className="text-xs text-neutral-500">Optional — assign one or more faculty members to this course.</p>
                    </div>

                    <div className="space-y-1">
                      <Label>Class Type</Label>
                      <Select
                        value={formData.classesType}
                        onValueChange={value => setFormData(prev => ({ ...prev, classesType: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select class type" />
                        </SelectTrigger>
                        <SelectContent>
                          {classTypes.map(type => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="credits">Credits</Label>
                      <Input
                        id="credits"
                        name="credits"
                        type="number"
                        min={1}
                        value={formData.credits}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="classesCount">Classes / Week</Label>
                      <Input
                        id="classesCount"
                        name="classesCount"
                        type="number"
                        min={1}
                        value={formData.classesCount}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  {renderStatus(status)}

                  <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full border border-black bg-black text-white hover:bg-black/90 py-5 text-base"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
                      </>
                    ) : (
                      <>
                        {isCreateMode ? (
                          <span className="flex gap-3 items-center">
                            <Plus className="mr-2 h-4 w-4" /> Create Course
                          </span>
                        ) : (
                          <span className="flex gap-3 items-center">
                            <Edit2 className="mr-2 h-4 w-4" /> Update Course
                          </span>
                        )}
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {isCreateMode && (
            <>
              <Separator />
              <Card className="border border-neutral-200 shadow-sm">
                <CardHeader className="border-b border-neutral-200 bg-neutral-50">
                  <CardTitle className="text-xl font-semibold text-neutral-900 flex items-center gap-2">
                    <FileSpreadsheet className="w-6 h-6" />
                    Bulk Upload Courses
                  </CardTitle>
                  <CardDescription className="text-neutral-600">
                    Upload multiple courses via CSV or Excel
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-6 space-y-4">
                  <div className="border border-neutral-200 rounded-lg p-4 bg-neutral-50">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-neutral-700 mt-0.5 shrink-0" />
                      <div className="text-sm text-neutral-700">
                        <p className="font-medium mb-1">File Requirements:</p>
                        <p className="text-neutral-600">
                        CSV or Excel file with columns: courseCode, courseName, programCodes, classesType, credits,
                          classesCount
                        </p>
                      </div>
                    </div>
                  </div>

                  <Label htmlFor="file-upload" className="cursor-pointer block">
                    <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 hover:border-neutral-400 hover:bg-neutral-50 transition-colors">
                      <div className="text-center">
                        <Upload className="mx-auto h-12 w-12 text-neutral-400" />
                        <p className="mt-2 text-sm text-neutral-600">
                          {file ? (
                            <span className="font-medium text-neutral-900">{file.name}</span>
                          ) : (
                            <>Click to upload or drag and drop</>
                          )}
                        </p>
                        <p className="text-xs text-neutral-500 mt-1">CSV, XLSX or XLS (MAX. 10MB)</p>
                      </div>
                    </div>
                    <Input
                      id="file-upload"
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </Label>

                  {renderStatus(bulkMessage)}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={handleBulkUpload}
                      disabled={!file || bulkLoading}
                      className="flex-1 bg-neutral-900 hover:bg-neutral-800 text-white font-medium h-11"
                    >
                      {bulkLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Courses
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={downloadSampleCSV}
                      variant="outline"
                      className="border-neutral-300 hover:bg-neutral-50 text-neutral-900 font-medium h-11"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Sample
                    </Button>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          className="border-neutral-300 hover:bg-neutral-50 text-neutral-900 font-medium h-11"
                        >
                          <FileSpreadsheet className="mr-2 h-4 w-4" />
                          Format Guide
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="text-2xl font-bold text-neutral-900">
                            File Format Guide
                          </DialogTitle>
                          <DialogDescription className="text-neutral-600">
                            Follow these guidelines for successful bulk upload
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6 w-full mt-4">
                          <div>
                            <h3 className="font-semibold text-lg mb-3 text-neutral-900">
                              Required Columns
                            </h3>

                            <div className="border border-neutral-200 w-full rounded-lg overflow-hidden">
                              <table className="w-full text-sm">
                                <thead className="bg-neutral-50">
                                  <tr className="border-b border-neutral-200">
                                    <th className="text-left py-3 px-4 font-semibold text-neutral-900">
                                      Column Name
                                    </th>
                                    <th className="text-left py-3 px-4 font-semibold text-neutral-900">
                                      Type
                                    </th>
                                    <th className="text-left py-3 px-4 font-semibold text-neutral-900">
                                      Example
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="bg-white">
                                  <tr className="border-b border-neutral-100">
                                    <td className="py-3 px-4 font-mono text-neutral-900">courseCode</td>
                                    <td className="py-3 px-4 text-neutral-600">Text (unique)</td>
                                    <td className="py-3 px-4 text-neutral-600">CS101</td>
                                  </tr>
                                  <tr className="border-b border-neutral-100">
                                    <td className="py-3 px-4 font-mono text-neutral-900">courseName</td>
                                    <td className="py-3 px-4 text-neutral-600">Text</td>
                                    <td className="py-3 px-4 text-neutral-600">Intro to CS</td>
                                  </tr>
                                  <tr className="border-b border-neutral-100">
                                    <td className="py-3 px-4 font-mono text-neutral-900">programCodes</td>
                                    <td className="py-3 px-4 text-neutral-600">Text (pipe/comma separated)</td>
                                    <td className="py-3 px-4 text-neutral-600">CS-2024|IT-2024</td>
                                  </tr>
                                  <tr className="border-b border-neutral-100">
                                    <td className="py-3 px-4 font-mono text-neutral-900">classesType</td>
                                    <td className="py-3 px-4 text-neutral-600">Text</td>
                                    <td className="py-3 px-4 text-neutral-600">lecture</td>
                                  </tr>
                                  <tr className="border-b border-neutral-100">
                                    <td className="py-3 px-4 font-mono text-neutral-900">credits</td>
                                    <td className="py-3 px-4 text-neutral-600">Number</td>
                                    <td className="py-3 px-4 text-neutral-600">3</td>
                                  </tr>
                                  <tr>
                                    <td className="py-3 px-4 font-mono text-neutral-900">classesCount</td>
                                    <td className="py-3 px-4 text-neutral-600">Number</td>
                                    <td className="py-3 px-4 text-neutral-600">4</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>

                          <div>
                            <h3 className="font-semibold text-lg mb-3 text-neutral-900">
                              Sample CSV Format
                            </h3>

                            <div className="bg-neutral-900 text-neutral-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
                              <pre>
                                courseCode,courseName,programCodes,classesType,credits,classesCount{"\n"}
                                CS101,Intro to CS,&quot;CS-2024|IT-2024&quot;,lecture,3,4{"\n"}
                                CS102,Data Structures,&quot;CS-2024&quot;,lab,2,2
                              </pre>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </PermissionGuard>
  );
};

export default CreateOrUpdateCoursePage;
