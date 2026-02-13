"use client"
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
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
    Check
} from 'lucide-react';
import { useParams } from 'next/navigation';
import * as XLSX from 'xlsx'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import LoadingComponent from '@/components/ui/loading';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { PermissionGuard } from '@/components/permission-guard';

type WorkingDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
type ClassInfo = { courseCode: string; courseName: string; faculty: string; facultyCode: string; classType: 'lecture' | 'lab' | 'tutorial' };
type ProgramEntry = { program: string; timetable: Record<WorkingDay, Record<string, ClassInfo | null>> };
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

interface ClassCellProps {
    classInfo: ClassInfo | null
}

const DraggableClassBlock = ({ classInfo }: ClassCellProps) => {
    if (!classInfo) {
        return <div className="text-center text-muted-foreground text-sm">—</div>
    }
    return (
        <div className="space-y-2">
            <div className="font-semibold text-sm">{classInfo.courseCode} - {classInfo.courseName}</div>
            <div className="text-[11px] inline-block bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded">{classInfo.faculty}</div>
            <div>
                <Badge variant="outline" className="mt-1 text-xs">{classInfo.classType}</Badge>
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
    const [downloadType, setDownloadType] = useState<'program' | 'faculty'>('program');
    const [downloadFormat, setDownloadFormat] = useState<'excel' | 'pdf' | 'jpg'>('excel');
    const [downloadTitle, setDownloadTitle] = useState<string>('');
    const [downloadSubheading, setDownloadSubheading] = useState<string>('');
    const [downloadDescription, setDownloadDescription] = useState<string>('');
    const [downloadFooter, setDownloadFooter] = useState<string>('');
    const [downloadLogoBase64, setDownloadLogoBase64] = useState<string>('');
    const [downloading, setDownloading] = useState<boolean>(false);
    const [downloadError, setDownloadError] = useState<string>('');
    const programTableRef = useRef<HTMLTableElement>(null);
    const facultyTableRef = useRef<HTMLTableElement>(null);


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


    const handleFrontendDownload = async () => {
        if (!timetableData) return;

        try {
            setDownloading(true);
            setDownloadError('');

            const title = downloadTitle || timetableData.name;
            const desc = downloadDescription || '';
            const footer = downloadFooter || '';
            const isProgram = downloadType === 'program';

            // ---------------------------------------------
            // 1. BUILD TABLE MATRIX (AOA)
            // ---------------------------------------------
            const aoa: any[][] = [];

            // Header rows
            aoa.push([title]);
            if (desc) aoa.push([desc]);
            aoa.push([]);

            // Columns
            aoa.push(['Time', ...timetableData.workingDays]);

            // Get table rows
            const programs = Object.keys(timetableData.schedule.timetable);
            const programEntry = timetableData.schedule.timetable[selectedProgram];

            timetableData.timeslots.forEach((slot) => {
                const row: string[] = [];
                row.push(slot.label);

                timetableData.workingDays.forEach((day) => {
                    if (slot.isFree) return row.push('LUNCH BREAK');

                    if (isProgram) {
                        const cls = programEntry?.timetable?.[day]?.[slot.startTime];
                        if (!cls) return row.push('');

                        const t = (cls.classType || '').toLowerCase();
                        return row.push(`${cls.courseCode} (${t})\n${cls.faculty}`);
                    }

                    // Faculty view
                    let cell = '';
                    for (const pid of programs) {
                        const entry = timetableData.schedule.timetable[pid];
                        const cls = entry.timetable?.[day]?.[slot.startTime];

                        if (cls && cls.facultyCode === selectedFaculty) {
                            const t = (cls.classType || '').toLowerCase();
                            cell = `${cls.courseCode} (${t})\n${entry.program}`;
                            break;
                        }
                    }
                    row.push(cell);
                });

                aoa.push(row);
            });

            if (footer) {
                aoa.push([]);
                aoa.push([footer]);
            }

            // ---------------------------------------------
            // 2. EXCEL DOWNLOAD
            // ---------------------------------------------
            if (downloadFormat === 'excel') {
                const ws = XLSX.utils.aoa_to_sheet(aoa);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(
                    wb,
                    ws,
                    isProgram ? 'Program' : 'Faculty'
                );
                const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

                const blob = new Blob([buffer], {
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                });

                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');

                const base =
                    isProgram
                        ? programEntry?.program || 'program'
                        : timetableData.schedule.facultyWorkload[selectedFaculty]?.name || 'faculty';

                link.href = url;
                link.download = `timetable-${base}.xlsx`;
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
                return;
            }

            // ====================================================================
            // 3. HTML → CANVAS → JPG/PDF
            //    (Sandboxed IFRAME removes lab() color + dark mode inheritance)
            // ====================================================================

            // Create isolated iframe
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.left = '-9999px';
            iframe.style.top = '0';
            iframe.style.width = '1200px';
            iframe.style.height = '800px';
            document.body.appendChild(iframe);

            // Write blank document (NO Tailwind, NO CSS vars)
            iframe.contentDocument!.open();
            iframe.contentDocument!.write(`
            <html>
                <head>
                    <style>
                        body {
                            margin: 0;
                            padding: 16px;
                            background: #ffffff !important;
                            color: #000 !important;
                            font-family: sans-serif !important;
                        }

                        .header { display: flex; align-items: center; gap: 12px; }
                        .title-wrap { flex: 1 1 auto; text-align: center; }
                        .logo-wrap { flex: 0 0 auto; display: flex; align-items: center; justify-content: flex-start; }

                        table {
                            width: 100%;
                            border-collapse: collapse;
                            margin-top: 12px;
                        }

                        th, td {
                            border: 1px solid #000;
                            padding: 8px;
                            vertical-align: top;
                            white-space: pre-line;
                            background: #ffffff;
                        }

                        th {
                            background: #f5f5f5;
                            text-align: center;
                            font-weight: bold;
                        }

                        .lunch { background: #fff3cd; color: #856404; text-align: center; font-weight: 600; }

                        .title { font-size: 22px; font-weight: 700; margin-bottom: 6px; text-align: center; }

                        .subtitle { font-size: 14px; color: #666666; margin-bottom: 10px; text-align: center; }

                        .footer {
                            margin-top: 12px;
                            font-size: 11px;
                        }
                        .faculty-chip { font-size: 12px; background: #eef6ff; color: #1e3a8a; border: 1px solid #cce1ff; padding: 4px 6px; border-radius: 4px; display: inline-block; }
                        .course-top { font-weight: 600; margin-bottom: 6px; }
                    </style>
                </head>
                <body></body>
            </html>
        `);
            iframe.contentDocument!.close();

            const doc = iframe.contentDocument!;
            const root = doc.body;

            // Header with logo left and centered title/subtitle
            const header = doc.createElement('div'); header.className = 'header';
            const logoWrap = doc.createElement('div'); logoWrap.className = 'logo-wrap';
            if (downloadLogoBase64) { const img = doc.createElement('img'); img.src = downloadLogoBase64; img.style.maxHeight = '64px'; img.style.objectFit = 'contain'; img.style.borderRadius = '6px'; logoWrap.appendChild(img); }
            const titleWrap = doc.createElement('div'); titleWrap.className = 'title-wrap';
            const h = doc.createElement('div'); h.className = 'title'; h.textContent = title; titleWrap.appendChild(h);
            if (downloadSubheading) { const sh = doc.createElement('div'); sh.className = 'subtitle'; sh.textContent = downloadSubheading; titleWrap.appendChild(sh); }
            header.appendChild(logoWrap); header.appendChild(titleWrap); root.appendChild(header);

            // Build table
            const table = doc.createElement('table');
            const thead = doc.createElement('thead');
            const trh = doc.createElement('tr');

            const thTime = doc.createElement('th');
            thTime.textContent = 'Time';
            trh.appendChild(thTime);

            timetableData.workingDays.forEach((day) => {
                const th = doc.createElement('th');
                th.textContent = day;
                trh.appendChild(th);
            });

            thead.appendChild(trh);
            table.appendChild(thead);

            const tbody = doc.createElement('tbody');

            const isProgramIframe = isProgram;
            const programEntryIframe = programEntry;

            timetableData.timeslots.forEach((slot) => {
                const tr = doc.createElement('tr');
                const tdTime = doc.createElement('td'); tdTime.textContent = slot.label; tr.appendChild(tdTime);
                timetableData.workingDays.forEach((day) => {
                    const td = doc.createElement('td');
                    if (slot.isFree) { td.className = 'lunch'; td.textContent = 'LUNCH BREAK'; tr.appendChild(td); return; }
                    if (isProgramIframe) {
                        const cls = programEntryIframe?.timetable?.[day]?.[slot.startTime];
                        if (cls) {
                            const top = doc.createElement('div'); top.className = 'course-top'; top.textContent = `${cls.courseCode} - ${cls.courseName}`;
                            const fac = doc.createElement('div'); fac.className = 'faculty-chip'; fac.textContent = cls.faculty;
                            td.appendChild(top); td.appendChild(fac);
                        }
                    } else {
                        const programs = Object.keys(timetableData.schedule.timetable);
                        for (const pid of programs) {
                            const entry = timetableData.schedule.timetable[pid];
                            const cls = entry.timetable?.[day]?.[slot.startTime];
                            if (cls && cls.facultyCode === selectedFaculty) {
                                const top = doc.createElement('div'); top.className = 'course-top'; top.textContent = `${cls.courseCode} - ${cls.courseName}`;
                                const fac = doc.createElement('div'); fac.className = 'faculty-chip'; fac.textContent = `${entry.program} · ${cls.faculty}`;
                                td.appendChild(top); td.appendChild(fac);
                                break;
                            }
                        }
                    }
                    tr.appendChild(td);
                });
                tbody.appendChild(tr);
            });

            table.appendChild(tbody);
            root.appendChild(table);

            // Description & Footer at end
            if (downloadDescription) { const d = doc.createElement('div'); d.className = 'subtitle'; d.textContent = downloadDescription; root.appendChild(d); }
            if (footer) { const f = doc.createElement('div'); f.className = 'footer'; f.textContent = footer; root.appendChild(f); }

            // Render to canvas
            const canvas = await html2canvas(root, {
                scale: 2,
                backgroundColor: '#ffffff',
                useCORS: true,
            });

            // Cleanup iframe
            document.body.removeChild(iframe);

            const base =
                isProgram
                    ? programEntry?.program || 'program'
                    : timetableData.schedule.facultyWorkload[selectedFaculty]?.name || 'faculty';

            const imgData = canvas.toDataURL('image/jpeg', 0.95);

            // -------------------- JPG --------------------
            if (downloadFormat === 'jpg') {
                const link = document.createElement('a');
                link.href = imgData;
                link.download = `timetable-${base}.jpg`;
                document.body.appendChild(link);
                link.click();
                link.remove();
                return;
            }

            // -------------------- PDF --------------------
            const pdf = new jsPDF('landscape', 'pt', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const ratio = Math.min(
                pageWidth / canvas.width,
                pageHeight / canvas.height
            );

            const imgWidth = canvas.width * ratio;
            const imgHeight = canvas.height * ratio;

            pdf.addImage(
                imgData,
                'JPEG',
                (pageWidth - imgWidth) / 2,
                (pageHeight - imgHeight) / 2,
                imgWidth,
                imgHeight
            );

            pdf.save(`timetable-${base}.pdf`);
        } catch (e: any) {
            setDownloadError(e?.message || 'Download failed');
        } finally {
            setDownloading(false);
        }
    };


    const detectConflicts = (schedule: Schedule) => {
        const conflictsList: Conflict[] = [];
        const facultySlots: { [key: string]: { program: string; classInfo: ClassInfo } } = {};

        Object.keys(schedule.timetable).forEach(programId => {
            const program: any = schedule.timetable[programId];

            Object.keys(program.timetable).forEach(day => {
                Object.keys(program.timetable[day]).forEach(time => {
                    const classInfo = program.timetable[day][time];

                    if (classInfo) {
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

                    if (classInfo && classInfo.facultyCode === facultyCode) {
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
    const programs = timetableData ? Object.keys(timetableData.schedule.timetable) : [];
    const facultyList = timetableData ? Object.keys(timetableData.schedule.facultyWorkload) : [];

    const ProgramComboBox = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
        const [open, setOpen] = useState(false);
        const options = programs.map((progId) => ({ value: progId, label: timetableData?.schedule.timetable[progId].program || progId }));
        const selectedLabel = options.find(o => o.value === value)?.label || 'Select program';
        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" aria-expanded={open} className="md:w-[450px] overflow-hidden w-[270px] md:max-w-[450px] justify-between">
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
                    </div>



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

                    {/* Download Options */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Download Timetable</CardTitle>
                            <CardDescription>Choose what to download and customize export options</CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">

                            {/* ------------------------------------------------ */}
                            {/* TIMETABLE TYPE */}
                            {/* ------------------------------------------------ */}
                            <div className="space-y-3">
                                <div className="text-sm font-medium text-foreground">Timetable Type</div>
                                <div className="flex gap-2">
                                    <Button
                                        variant={downloadType === 'program' ? 'default' : 'outline'}
                                        onClick={() => setDownloadType('program')}
                                    >
                                        Program
                                    </Button>
                                    <Button
                                        variant={downloadType === 'faculty' ? 'default' : 'outline'}
                                        onClick={() => setDownloadType('faculty')}
                                    >
                                        Faculty
                                    </Button>
                                </div>

                                <div className="mt-2">
                                    {downloadType === 'program' ? (
                                        <ProgramComboBox value={selectedProgram} onChange={setSelectedProgram} />
                                    ) : (
                                        <FacultyComboBox value={selectedFaculty} onChange={setSelectedFaculty} />
                                    )}
                                </div>
                            </div>

                            {/* ------------------------------------------------ */}
                            {/* LINE 1 — TITLE / SUBHEADING / FOOTER */}
                            {/* ------------------------------------------------ */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <Input
                                    placeholder="Title"
                                    value={downloadTitle}
                                    onChange={(e) => setDownloadTitle(e.target.value)}
                                />
                                <Input
                                    placeholder="Subheading"
                                    value={downloadSubheading}
                                    onChange={(e) => setDownloadSubheading(e.target.value)}
                                />
                                <Input
                                    placeholder="Footer"
                                    value={downloadFooter}
                                    onChange={(e) => setDownloadFooter(e.target.value)}
                                />
                            </div>

                            {/* ------------------------------------------------ */}
                            {/* LINE 2 — DESCRIPTION + LOGO */}
                            {/* ------------------------------------------------ */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                {/* 3/4 width */}
                                <textarea
                                    className="md:col-span-3 min-h-28 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Description"
                                    value={downloadDescription}
                                    onChange={(e) => setDownloadDescription(e.target.value)}
                                />

                                {/* 1/4 width Logo upload */}
                                <div className="space-y-2 border-dashed border-2 p-2 h-[150px] rounded-md">
                                    <div className="text-sm font-medium text-foreground">Logo</div>
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;
                                            const reader = new FileReader();
                                            reader.onload = () => {
                                                const res = reader.result as string;
                                                setDownloadLogoBase64(res);
                                            };
                                            reader.readAsDataURL(file);
                                        }}
                                    />
                                    {downloadLogoBase64 && (
                                        <img
                                            src={downloadLogoBase64}
                                            alt="Preview"
                                            className="w-16 h-16 rounded-md object-fit"
                                        />
                                    )}
                                </div>
                            </div>

                            {/* ------------------------------------------------ */}
                            {/* DOWNLOAD BUTTON + FORMAT DROPDOWN */}
                            {/* ------------------------------------------------ */}
                            <div className="flex flex-col gap-2 w-full">

                                {/* FORMAT SELECTION */}
                                <div className="flex justify-end">
                                    <div className="flex gap-2">
                                        <Button
                                            variant={downloadFormat === 'excel' ? 'default' : 'outline'}
                                            onClick={() => setDownloadFormat('excel')}
                                        >
                                            Excel
                                        </Button>
                                        <Button
                                            variant={downloadFormat === 'pdf' ? 'default' : 'outline'}
                                            onClick={() => setDownloadFormat('pdf')}
                                        >
                                            PDF
                                        </Button>
                                        <Button
                                            variant={downloadFormat === 'jpg' ? 'default' : 'outline'}
                                            onClick={() => setDownloadFormat('jpg')}
                                        >
                                            JPG
                                        </Button>
                                    </div>
                                </div>

                                {/* ERROR */}
                                {downloadError && (
                                    <Alert variant="destructive">
                                        <AlertDescription>{downloadError}</AlertDescription>
                                    </Alert>
                                )}

                                {/* FULL-WIDTH DOWNLOAD BUTTON */}
                                <Button
                                    className="w-full h-11 text-base"
                                    disabled={downloading || !timetableData}
                                    onClick={handleFrontendDownload}
                                >
                                    {downloading ? 'Preparing...' : 'Download Timetable'}
                                </Button>
                            </div>

                        </CardContent>
                    </Card>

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
                                            <CardDescription>Simple tabular view</CardDescription>
                                        </div>
                                        <ProgramComboBox value={selectedProgram} onChange={setSelectedProgram} />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <table ref={programTableRef} className="w-full border-collapse table-fixed">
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

                                                            if (slot.isFree) {
                                                                return (
                                                                    <td key={`${day}-${slot.startTime}`} className="border border-yellow-200 bg-yellow-50">
                                                                        <div className="p-3 text-center text-yellow-700 text-sm font-semibold">LUNCH BREAK</div>
                                                                    </td>
                                                                );
                                                            }

                                                            return (
                                                                <td key={`${day}-${slot.startTime}`} className="border border-border p-2 align-top">
                                                                    <DraggableClassBlock classInfo={classData || null} />
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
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
                                        <table ref={facultyTableRef} className="w-full border-collapse table-fixed">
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
                                                                        <td key={`${day}-${slot.startTime}`} className="border border-yellow-200 bg-yellow-50">
                                                                            <div className="p-3 text-center text-yellow-700 text-sm font-semibold">LUNCH BREAK</div>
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
                                                                        <div className="space-y-1">
                                                                            <div className="font-semibold text-sm">{classAtTime.courseCode}</div>
                                                                            <div className="text-xs">{classAtTime.courseName}</div>
                                                                            <div className="text-xs">{classAtTime.program}</div>
                                                                            <Badge variant="outline" className="mt-1 text-xs">{classAtTime.classType}</Badge>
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
                        </TabsContent>
                    </Tabs>
                </div>
            </div></PermissionGuard>
            );
};

            export default TimetableManager;
