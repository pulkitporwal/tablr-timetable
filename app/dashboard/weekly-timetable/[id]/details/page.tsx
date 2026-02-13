"use client"
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import {
    Calendar,
    Users,
    BookOpen,
    Clock,
    AlertCircle,
    GripVertical,
    Save,
    RotateCcw,
    BarChart3,
    ChevronsUpDown,
    Check,
    Download
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import LoadingComponent from '@/components/ui/loading';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import Link from 'next/link';
import { PermissionGuard } from '@/components/permission-guard';

type WorkingDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
type ClassInfo = { courseCode: string; courseName: string; faculty: string; facultyCode: string; classType: 'lecture' | 'lab' | 'tutorial' };
type ProgramEntry = { program: string; timetable: Record<WorkingDay, Record<string, ClassInfo | null | "reserved">> };
type FacultyWorkloadEntry = { name: string; scheduledSlots?: number; totalHours: number; courses?: string[] };
type Schedule = { timetable: Record<string, ProgramEntry>; facultyWorkload: Record<string, FacultyWorkloadEntry> };
type TimetableData = { name: string; durationMinutes?: number; workingDays: WorkingDay[]; timeslots: { label: string; startTime: string; endTime: string; durationMinutes?: number; isFree: boolean }[]; schedule: Schedule };
type Conflict = { faculty: string; day: WorkingDay; time: string; programs: string[] };
type Stats = { totalClasses: number; lectureCount: number; labCount: number; tutorialCount: number; courseCounts: Record<string, number> };

const getClassTypeColor = (type: string): string => {
    const t = (type || '').toLowerCase();
    const colors: Record<string, string> = {
        lecture: 'bg-gray-100 text-gray-800 border-gray-300',
        lab: 'bg-slate-200 text-slate-700 border-slate-400',
        tutorial: 'bg-purple-100 text-purple-800 border-purple-300',
    };
    return colors[t] || 'bg-gray-100 text-gray-800 border-gray-300';
};

interface DraggableClassBlockProps {
    classInfo: ClassInfo | null
    id: string
    isEmpty: boolean
    onDragStart?: (e: React.DragEvent<HTMLDivElement>, classData: ClassInfo) => void
}

const DraggableClassBlock = ({ classInfo, id, isEmpty, onDragStart }: DraggableClassBlockProps) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
        id,
        data: classInfo as any,
        disabled: isEmpty
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition: isDragging ? 'none' : 'all 0.2s'
    }

    if (!classInfo || isEmpty) {
        return (
            <div
                ref={setNodeRef}
                style={style}
                className="h-28 flex items-center justify-center text-muted-foreground text-sm border-2 border-dashed border-border rounded-lg"
            >
                Drop here
            </div>
        )
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`${getClassTypeColor(classInfo.classType)} p-3 rounded-lg border-2 cursor-move hover:shadow-lg group transition-all w-[380px] min-h-[100px] max-h-[220px] overflow-auto resize-y ${isDragging ? 'opacity-50 shadow-lg ring-2 ring-blue-500 z-50' : ''
                }`}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{classInfo.courseCode}</div>
                    <div className="text-xs truncate mt-1">{classInfo.courseName}</div>
                    <div className="text-xs mt-2 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span className="truncate">{classInfo.faculty}</span>
                    </div>
                    <Badge variant="outline" className="mt-2 text-xs">
                        {classInfo.classType}
                    </Badge>
                </div>
                <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
            </div>
        </div>
    )
}

const TimetableManager = () => {
    const params = useParams();
    const id = params?.id as string;
    const [timetableData, setTimetableData] = useState<TimetableData | null>(null);
    const [view, setView] = useState<'class' | 'faculty'>('class');
    const [selectedProgram, setSelectedProgram] = useState<string>('');
    const [selectedFaculty, setSelectedFaculty] = useState<string>('');
    const [hasChanges, setHasChanges] = useState<boolean>(false);
    const [conflicts, setConflicts] = useState<Conflict[]>([]);
    const [updatesRemaining, setUpdatesRemaining] = useState<number>(3);
    const [dragMessage, setDragMessage] = useState<string>('');

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    )

    useEffect(() => {
        const fetchTimetable = async () => {
            try {
                const res = await fetch(`/api/weekly-timetable/${id}`);
                const data = await res.json();
                if (data.success && data.data) {
                    const tt = data.data as {
                        name: string;
                        workingDays: WorkingDay[];
                        timeslots: any[];
                        schedule: Schedule;
                        updateCount?: number
                    };

                    const transformedTimeslots = tt.timeslots.map(slot => {
                        const normalizeTime = (timeStr: string) => {
                            const [hour, minute] = timeStr.includes(":") ? timeStr.split(':') : [timeStr, '00'];
                            return `${hour.padStart(2, '0')}:${minute || '00'}`;
                        };

                        const normalizedTime = normalizeTime(slot.label);

                        return {
                            label: slot.label,
                            startTime: normalizedTime,
                            endTime: normalizedTime,
                            isFree: slot.isFree
                        };
                    });

                    const orderedDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                    const workingDays = orderedDays.filter((day: any) => tt.workingDays.includes(day)) as WorkingDay[];

                    const normalizedSchedule = { ...tt.schedule };
                    Object.keys(normalizedSchedule.timetable).forEach(programId => {
                        const program = normalizedSchedule.timetable[programId];
                        const normalizedTimetable: Record<WorkingDay, Record<string, ClassInfo | null>> = {} as any;

                        Object.keys(program.timetable).forEach((day: any) => {
                            normalizedTimetable[day as WorkingDay] = {};
                            Object.keys((program as any).timetable[day]).forEach((time: any) => {
                                const [hour, minute] = time.split(':');
                                const normalizedTime = `${hour.padStart(2, '0')}:${minute}`;
                                normalizedTimetable[day as WorkingDay][normalizedTime] = (program as any).timetable[day][time];
                            });
                        });

                        program.timetable = normalizedTimetable;
                    });

                    setTimetableData({
                        name: tt.name,
                        workingDays: workingDays,
                        timeslots: transformedTimeslots,
                        schedule: normalizedSchedule
                    });

                    detectConflicts(normalizedSchedule);

                    const programKeys = Object.keys(normalizedSchedule?.timetable || {});
                    if (programKeys.length) setSelectedProgram(programKeys[0]);
                    const facKeys = Object.keys(normalizedSchedule?.facultyWorkload || {});
                    if (facKeys.length) setSelectedFaculty(facKeys[0]);
                    const remaining = 3 - (tt.updateCount ?? 0);
                    setUpdatesRemaining(remaining > 0 ? remaining : 0);
                }
            } catch (e) {
                console.error('Failed to fetch timetable:', e);
            }
        };
        if (id) fetchTimetable();
    }, [id]);

    console.log(timetableData)

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event

        if (!over || active.id === over.id || !timetableData) return

        const activeId = String(active.id)
        const overId = String(over.id)

        const [activeProgramId, activeDay, activeTime] = activeId.split('-').slice(0, 3)
        const [overProgramId, overDay, overTime] = overId.split('-').slice(0, 3)

        if (activeProgramId !== overProgramId) return

        const overTimeSlot = timetableData.timeslots.find((s) => s.startTime === overTime);
        if (overTimeSlot?.isFree) {
            setDragMessage('Cannot move classes to free slots');
            setTimeout(() => setDragMessage(''), 3000);
            return;
        }

        setTimetableData(prev => {
            if (!prev) return prev

            const newData = JSON.parse(JSON.stringify(prev))
            const activeProgram = newData.schedule.timetable[activeProgramId]

            const activeCourse = activeProgram.timetable[activeDay]?.[activeTime]
            const overCourse = activeProgram.timetable[overDay]?.[overTime]

            // Faculty conflict detection
            const hasFacultyConflict = (
                sched: Schedule,
                facultyCode: string,
                day: WorkingDay,
                time: string,
                ignore?: { program?: string; day?: WorkingDay; time?: string }
            ): boolean => {
                const programs = Object.keys(sched.timetable);
                for (const pid of programs) {
                    const entry = sched.timetable[pid];
                    const cls: any = entry.timetable[day]?.[time];
                    if (ignore && pid === ignore.program && day === ignore.day && time === ignore.time) continue;
                    if (cls && cls.facultyCode === facultyCode) return true;
                }
                return false;
            };

            if (activeCourse) {
                const conflictForActive = hasFacultyConflict(newData.schedule, activeCourse.facultyCode, overDay as WorkingDay, overTime, {
                    program: activeProgramId,
                    day: activeDay as WorkingDay,
                    time: activeTime,
                });
                if (conflictForActive) {
                    setDragMessage('Move blocked: faculty conflict at target time');
                    setTimeout(() => setDragMessage(''), 3000);
                    return prev;
                }
            }

            if (overCourse) {
                const conflictForOver = hasFacultyConflict(newData.schedule, overCourse.facultyCode, activeDay as WorkingDay, activeTime, {
                    program: overProgramId,
                    day: overDay as WorkingDay,
                    time: overTime,
                });
                if (conflictForOver) {
                    setDragMessage('Swap blocked: faculty conflict at source time');
                    setTimeout(() => setDragMessage(''), 3000);
                    return prev;
                }
            }

            if (!activeProgram.timetable[activeDay]) activeProgram.timetable[activeDay] = {}
            if (!activeProgram.timetable[overDay]) activeProgram.timetable[overDay] = {}

            activeProgram.timetable[activeDay][activeTime] = overCourse
            activeProgram.timetable[overDay][overTime] = activeCourse

            detectConflicts(newData.schedule);
            return newData
        })

        setHasChanges(true)
    }

    const detectConflicts = (schedule: Schedule) => {
        const conflictsList: Conflict[] = [];
        const facultySlots: { [key: string]: { program: string; classInfo: ClassInfo } } = {};

        Object.keys(schedule.timetable).forEach(programId => {
            const program: any = schedule.timetable[programId];

            Object.keys(program.timetable).forEach(day => {
                Object.keys(program.timetable[day]).forEach(time => {
                    const classInfo = program.timetable[day][time];

                    if (classInfo && typeof classInfo === "object" && classInfo !== null) {
                        const slotKey = `${classInfo.facultyCode}-${day}-${time}`;

                        if (facultySlots[slotKey]) {
                            conflictsList.push({
                                faculty: classInfo.faculty,
                                day: day as WorkingDay,
                                time,
                                programs: [facultySlots[slotKey].program, program.program]
                            });
                        } else {
                            facultySlots[slotKey] = { program: program.program, classInfo };
                        }
                    }
                });
            });
        });

        setConflicts(conflictsList);
    };

    const handleSave = async () => {
        if (!timetableData) return;
        try {

            const res = await fetch(`/api/weekly-timetable/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...timetableData, schedule: timetableData.schedule })
            });
            const data = await res.json();
            if (data.data) {
                toast(data.msg)
                setHasChanges(false);
                const tt = data.data as { updateCount?: number };
                const remaining = 3 - (tt.updateCount ?? 0);
                setUpdatesRemaining(remaining > 0 ? remaining : 0);
            } else {
                alert(data.msg || 'Unable to save timetable');
            }
        } catch (error) {
            console.error('Save error:', error);
            alert('Unable to save timetable');
        }
    };

    const handleReset = async () => {
        try {
            const res = await fetch(`/api/weekly-timetable/${id}`);
            const data = await res.json();
            if (data.success && data.data) {
                const tt = data.data as {
                    name: string;
                    workingDays: WorkingDay[];
                    timeslots: any[];
                    schedule: Schedule;
                    updateCount?: number
                };

                const transformedTimeslots = tt.timeslots.map(slot => {
                    const normalizeTime = (timeStr: string) => {
                        const [hour, minute] = timeStr.split(':');
                        return `${hour.padStart(2, '0')}:${minute || '00'}`;
                    };

                    const normalizedTime = normalizeTime(slot.label);

                    return {
                        label: slot.label,
                        startTime: normalizedTime,
                        endTime: normalizedTime,
                        isFree: slot.isFree
                    };
                });

                const orderedDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                const workingDays = orderedDays.filter(day => tt.workingDays.includes(day as any)) as WorkingDay[];

                const normalizedSchedule = { ...tt.schedule };
                Object.keys(normalizedSchedule.timetable).forEach(programId => {
                    const program = normalizedSchedule.timetable[programId];
                    const normalizedTimetable: Record<WorkingDay, Record<string, ClassInfo | null>> = {} as any;

                    Object.keys(program.timetable).forEach(day => {
                        normalizedTimetable[day as WorkingDay] = {};
                        Object.keys((program as any).timetable[day]).forEach(time => {
                            const [hour, minute] = time.split(':');
                            const normalizedTime = `${hour.padStart(2, '0')}:${minute}`;
                            normalizedTimetable[day as WorkingDay][normalizedTime] = (program as any).timetable[day][time];
                        });
                    });

                    program.timetable = normalizedTimetable;
                });

                setTimetableData({
                    name: tt.name,
                    workingDays: workingDays,
                    timeslots: transformedTimeslots,
                    schedule: normalizedSchedule
                });
                setHasChanges(false);
                setConflicts([]);
                const remaining = 3 - (tt.updateCount ?? 0);
                setUpdatesRemaining(remaining > 0 ? remaining : 0);
            }
        } catch (error) {
            console.error('Reset error:', error);
        }
    };

    const calculateStats = (): Stats => {
        if (!timetableData) {
            return { totalClasses: 0, lectureCount: 0, labCount: 0, tutorialCount: 0, courseCounts: {} };
        }

        const schedule = timetableData.schedule.timetable[selectedProgram]?.timetable || {};
        let totalClasses = 0;
        let lectureCount = 0;
        let labCount = 0;
        let tutorialCount = 0;
        const courseCounts: Record<string, number> = {};

        Object.values(schedule).forEach(day => {
            Object.values(day).forEach((slot: any) => {
                if (slot) {
                    totalClasses++;
                    const t = (slot.classType || '').toLowerCase();
                    if (t === 'lecture') lectureCount++;
                    if (t === 'lab') labCount++;
                    if (t === 'tutorial') tutorialCount++;
                    courseCounts[slot.courseCode] = (courseCounts[slot.courseCode] || 0) + 1;
                }
            });
        });

        return { totalClasses, lectureCount, labCount, tutorialCount, courseCounts };
    };

    const getFacultySchedule = (facultyCode: string): { [day in WorkingDay]: (ClassInfo & { time: string; program: string })[] } => {
        if (!timetableData) return {} as any;

        const facultySchedule = {} as { [day in WorkingDay]: (ClassInfo & { time: string; program: string })[] };

        timetableData.workingDays.forEach(day => {
            facultySchedule[day] = [];
        });

        Object.keys(timetableData.schedule.timetable).forEach(programId => {
            const program: any = timetableData.schedule.timetable[programId];

            Object.keys(program.timetable).forEach(day => {
                Object.keys(program.timetable[day]).forEach(time => {
                    const classInfo = program.timetable[day][time];

                    if (classInfo && typeof classInfo === "object" && classInfo !== null && classInfo.facultyCode === facultyCode) {
                        facultySchedule[day as WorkingDay].push({
                            time,
                            ...classInfo,
                            program: program.program
                        });
                    }
                });
            });
        });

        return facultySchedule;
    };

    const getSortableItems = () => {
        if (!timetableData || !selectedProgram) return []
        const programEntry = timetableData.schedule.timetable[selectedProgram]
        if (!programEntry) return []

        const items: string[] = []
        Object.entries(programEntry.timetable).forEach(([day]) => {
            timetableData.timeslots.forEach((slot) => {
                const itemId = `${selectedProgram}-${day}-${slot.startTime}`
                items.push(itemId)
            })
        })
        return items
    }

    const stats = calculateStats();
    const programs = timetableData ? Object.keys(timetableData.schedule.timetable) : [];
    const facultyList = timetableData ? Object.keys(timetableData.schedule.facultyWorkload) : [];

    const ProgramComboBox = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
        const [open, setOpen] = useState(false);
        const options = programs.map((progId) => ({ value: progId, label: timetableData?.schedule.timetable[progId].program || progId }));
        const selectedLabel = options.find(o => o.value === value)?.label || 'Select program';
        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" aria-expanded={open} className="md:w-[400px] overflow-hidden w-[270px] md:max-w-[450px] justify-between">
                        {selectedLabel}
                        <ChevronsUpDown className="h-4 w-4 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                    <Command>
                        <CommandInput placeholder="Search program..." />
                        <CommandEmpty>No program found.</CommandEmpty>
                        <CommandList>
                            <CommandGroup>
                                {options.map((opt) => (
                                    <CommandItem key={opt.value} value={opt.label} onSelect={() => { onChange(opt.value); setOpen(false); }}>
                                        <Check className={`mr-2 h-4 w-4 ${value === opt.value ? 'opacity-100' : 'opacity-0'}`} />
                                        {opt.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        );
    };

    const FacultyComboBox = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
        const [open, setOpen] = useState(false);
        const options = facultyList.map((facId) => ({ value: facId, label: timetableData?.schedule.facultyWorkload[facId].name || facId }));
        const selectedLabel = options.find(o => o.value === value)?.label || 'Select faculty';
        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" aria-expanded={open} className="min-w-[400px] max-w-[450px] justify-between">
                        {selectedLabel}
                        <ChevronsUpDown className="h-4 w-4 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                    <Command>
                        <CommandInput placeholder="Search faculty..." />
                        <CommandEmpty>No faculty found.</CommandEmpty>
                        <CommandList>
                            <CommandGroup>
                                {options.map((opt) => (
                                    <CommandItem key={opt.value} value={opt.label} onSelect={() => { onChange(opt.value); setOpen(false); }}>
                                        <Check className={`mr-2 h-4 w-4 ${value === opt.value ? 'opacity-100' : 'opacity-0'}`} />
                                        {opt.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        );
    };

    if (!timetableData) {
        return (
            <div className="min-h-screen bg-background p-6 flex items-center justify-center">
                <LoadingComponent size='100px' />
            </div>
        );
    }

    return (
        <PermissionGuard requiredPermissions={["weekly_timetable.read"]}>
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-foreground">{timetableData.name}</h1>
                            <p className="text-muted-foreground mt-1">Manage and optimize your class schedules</p>
                        </div>

                        <div className="flex gap-3">
                            {hasChanges && (
                                <Button variant="outline" onClick={handleReset} className="gap-2">
                                    <RotateCcw className="w-4 h-4" />
                                    Reset
                                </Button>
                            )}
                            <Button
                                onClick={handleSave}
                                disabled={!hasChanges || updatesRemaining === 0}
                                className="gap-2"
                            >
                                <Save className="w-4 h-4" />
                                Save Changes
                            </Button>
                        </div>
                    </div>

                    {/* Update Limit Info */}
                    <Alert>
                        <AlertDescription>
                            Updates remaining for this timetable: <strong>{updatesRemaining}</strong> / 3
                        </AlertDescription>
                    </Alert>

                    {dragMessage && (
                        <Alert variant="destructive">
                            <AlertDescription>{dragMessage}</AlertDescription>
                        </Alert>
                    )}

                    {/* Conflicts Alert */}
                    {conflicts.length > 0 && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                <strong>Warning:</strong> {conflicts.length} scheduling conflict(s) detected.
                                Faculty members are assigned to multiple classes at the same time.
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-medium text-muted-foreground">Total Classes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-4xl font-bold text-foreground">{stats.totalClasses}</div>
                                <p className="text-xs text-muted-foreground mt-1">Per week</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Lectures</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-primary">{stats.lectureCount}</div>
                                <p className="text-xs text-muted-foreground mt-1">Theory classes</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Labs</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-gray-600">{stats.labCount}</div>
                                <p className="text-xs text-muted-foreground mt-1">Practical sessions</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Tutorials</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-slate-600">{stats.tutorialCount}</div>
                                <p className="text-xs text-muted-foreground mt-1">Discussion sessions</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Main Content */}
                    <Tabs value={view} onValueChange={(val: any) => setView(val)} className="space-y-4">
                        <TabsList className="grid w-full max-w-md grid-cols-2">
                            <TabsTrigger value="class" className="gap-2">
                                <BookOpen className="w-4 h-4" />
                                Class-Wise View
                            </TabsTrigger>
                            <TabsTrigger value="faculty" className="gap-2">
                                <Users className="w-4 h-4" />
                                Faculty-Wise View
                            </TabsTrigger>
                        </TabsList>

                        {/* Class-Wise View */}
                        <TabsContent value="class" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <div className="flex md:items-center flex-col md:flex-row gap-3 md:justify-between">
                                        <div>
                                            <CardTitle>Program Schedule</CardTitle>
                                            <CardDescription>Drag and drop classes to reschedule</CardDescription>
                                        </div>
                                        <ProgramComboBox value={selectedProgram} onChange={setSelectedProgram} />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                            <SortableContext items={getSortableItems()} strategy={verticalListSortingStrategy}>
                                                <table className="w-full border-collapse table-fixed">
                                                    <thead>
                                                        <tr>
                                                            <th className="border border-border bg-muted p-3 text-left font-semibold text-foreground min-w-[400px] w-[200px] h-[60px] ">
                                                                Time
                                                            </th>
                                                            {timetableData.workingDays.map(day => (
                                                                <th key={day} className="border border-border bg-muted p-3 text-center font-semibold text-foreground w-[400px] max-w-[450px] h-[60px]">
                                                                    {day}
                                                                </th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {timetableData.timeslots.map(slot => (
                                                            <tr key={Math.random().toString(36).substring(2)}>
                                                                <td className="border border-border p-3 bg-card font-medium text-sm text-foreground">
                                                                    <div className="flex items-center gap-2">
                                                                        <Clock className="w-4 h-4 text-muted-foreground" />
                                                                        <div>
                                                                            <div>{slot.label}</div>
                                                                            <div className="text-xs text-muted-foreground">{slot?.durationMinutes}</div>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                {timetableData.workingDays.map(day => {
                                                                    const classData = timetableData.schedule.timetable[selectedProgram]?.timetable[day]?.[slot.startTime];
                                                                    const itemId = `${selectedProgram}-${day}-${slot.startTime}`
                                                                    const isReserved = classData === "reserved" || (typeof classData === "string" && classData === "reserved");

                                                                    if (slot.isFree) {
                                                                        return (
                                                                            <td key={`${day}-${slot.startTime}`} className="border border-border bg-muted">
                                                                                <div className="p-3 text-center text-muted-foreground text-sm font-semibold">
                                                                                    LUNCH BREAK
                                                                                </div>
                                                                            </td>
                                                                        );
                                                                    }

                                                                    if (isReserved) {
                                                                        return (
                                                                            <td key={`${day}-${slot.startTime}`} className="border bg-red-50 border-red-200">
                                                                                <div className="p-3 text-center text-red-700 text-sm font-semibold flex flex-col items-center gap-1">
                                                                                    <AlertCircle className="w-5 h-5" />
                                                                                    Reserved
                                                                                </div>
                                                                            </td>
                                                                        );
                                                                    }

                                                                    return (
                                                                        <td key={`${day}-${slot.startTime}`} className="border border-border p-2 align-top">
                                                                            <DraggableClassBlock
                                                                                classInfo={classData && typeof classData === "object" ? classData : null}
                                                                                id={itemId}
                                                                                isEmpty={!classData || isReserved}
                                                                            />
                                                                        </td>
                                                                    );
                                                                })}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </SortableContext>
                                        </DndContext>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Course Distribution Chart */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="w-5 h-5" />
                                        Course Distribution
                                    </CardTitle>
                                    <CardDescription>Weekly class frequency per course</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {Object.entries(stats.courseCounts).map(([course, count]) => (
                                            <div key={course} className="flex items-center gap-3">
                                                <div className="w-24 text-sm font-medium text-foreground">{course}</div>
                                                <div className="flex-1 bg-muted rounded-full h-8 overflow-hidden">
                                                    <div
                                                        className="bg-primary h-full flex items-center justify-end px-3 text-primary-foreground text-sm font-semibold transition-all"
                                                        style={{ width: `${(count / stats.totalClasses) * 100}%` }}
                                                    >
                                                        {count}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Faculty-Wise View */}
                        <TabsContent value="faculty" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle>Faculty Schedule</CardTitle>
                                            <CardDescription>View individual faculty member schedules</CardDescription>
                                        </div>
                                        <FacultyComboBox value={selectedFaculty} onChange={setSelectedFaculty} />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse table-fixed">
                                            <thead>
                                                <tr>
                                                    <th className="border border-border bg-muted p-3 text-left font-semibold text-foreground min-w-[400px] w-[200px] h-[60px]">
                                                        Time
                                                    </th>
                                                    {timetableData.workingDays.map(day => (
                                                        <th key={day} className="border border-border bg-muted p-3 text-center font-semibold text-foreground w-[300px] max-w-[350px]  ">
                                                            {day}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {timetableData.timeslots.map(slot => {
                                                    const facultySchedule = getFacultySchedule(selectedFaculty);

                                                    return (
                                                        <tr key={Math.random().toString(36).substring(2)}>
                                                            <td className="border border-border p-3 bg-card font-medium text-sm text-foreground">
                                                                <div className="flex items-center gap-2">
                                                                    <Clock className="w-4 h-4 text-muted-foreground" />
                                                                    <div>
                                                                        <div>{slot.label}</div>
                                                                        <div className="text-xs text-muted-foreground">{slot.startTime} - {slot.endTime}</div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            {timetableData.workingDays.map(day => {
                                                                const dayClasses = facultySchedule[day] || [];
                                                                const classAtTime = dayClasses.find(c => c.time === slot.startTime);

                                                                if (slot.isFree) {
                                                                    return (
                                                                        <td key={`${day}-${slot.startTime}`} className="border border-border bg-muted">
                                                                            <div className="p-3 text-center text-muted-foreground text-sm font-semibold">
                                                                                LUNCH BREAK
                                                                            </div>
                                                                        </td>
                                                                    );
                                                                }

                                                                if (!classAtTime) {
                                                                    return (
                                                                        <td key={`${day}-${slot.startTime}`} className="border border-border p-3">
                                                                            <div className="text-center text-muted-foreground text-sm">
                                                                                —
                                                                            </div>
                                                                        </td>
                                                                    );
                                                                }

                                                                return (
                                                                    <td key={`${day}-${slot.startTime}`} className="border border-border p-2 align-top">
                                                                        <div className={`${getClassTypeColor(classAtTime.classType)} p-3 rounded-lg border-2 w-full min-w-40 max-w-[280px] min-h-[100px] max-h-[220px] overflow-auto resize-y`}>
                                                                            <div className="font-semibold text-sm truncate">{classAtTime.courseCode}</div>
                                                                            <div className="text-xs truncate mt-1">{classAtTime.courseName}</div>
                                                                            <div className="text-xs mt-2">{classAtTime.program}</div>
                                                                            <Badge variant="outline" className="mt-2 text-xs">
                                                                                {classAtTime.classType}
                                                                            </Badge>
                                                                        </div>
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Faculty Workload */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="w-5 h-5" />
                                        Faculty Workload
                                    </CardTitle>
                                    <CardDescription>Hours and courses assigned to faculty members</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {facultyList.map(facId => {
                                            const faculty = timetableData.schedule.facultyWorkload[facId];
                                            const maxHours = 20;
                                            const percentage = (faculty.totalHours / maxHours) * 100;

                                            return (
                                                <div key={facId} className="border border-border rounded-lg p-4">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div>
                                                            <h3 className="font-semibold text-foreground">{faculty.name}</h3>
                                                            <p className="text-xs text-muted-foreground">
                                                                {faculty.courses?.length || 0} course(s)
                                                            </p>
                                                        </div>
                                                        <Badge variant={percentage > 90 ? 'destructive' : 'outline'}>
                                                            {faculty.totalHours}h / {maxHours}h
                                                        </Badge>
                                                    </div>
                                                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                                                        <div
                                                            className={`h-full ${percentage > 90 ? 'bg-red-500' : 'bg-green-500'} transition-all`}
                                                            style={{ width: `${Math.min(percentage, 100)}%` }}
                                                        />
                                                    </div>
                                                    {faculty.courses && faculty.courses.length > 0 && (
                                                        <div className="mt-3 flex flex-wrap gap-2">
                                                            {faculty.courses.map(course => (
                                                                <Badge key={course} variant="secondary" className="text-xs">
                                                                    {course}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    {/* Conflicts Detail */}
                    {conflicts.length > 0 && (
                        <Card className="border-destructive">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-destructive">
                                    <AlertCircle className="w-5 h-5" />
                                    Scheduling Conflicts
                                </CardTitle>
                                <CardDescription>Details of detected faculty scheduling conflicts</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {conflicts.map((conflict, idx) => (
                                        <div key={idx} className="border border-destructive rounded-lg p-3 bg-destructive/5">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="font-semibold text-foreground">{conflict.faculty}</div>
                                                <Badge variant="destructive">{conflict.day} at {conflict.time}</Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Assigned to {conflict.programs.join(', ')} simultaneously
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                    )}
                    <Link href={`/dashboard/weekly-timetable/${id}/download`} className="w-full flex items-center justify-center gap-2 btn btn-primary bg-primary text-primary-foreground py-2 rounded-2xl "><Download /> Download</Link>
                </div>
            </div>
        </PermissionGuard>
    );
};

export default TimetableManager;