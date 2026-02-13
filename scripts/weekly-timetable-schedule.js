export default class WeeklyClassTimetableScheduler {
    constructor(courses, programs, faculty, workingDays, timeslots) {
        this.courses = courses;
        this.programs = programs;
        this.faculty = faculty;
        this.workingDays = workingDays;
        // FIX 1: Keep free slots too, they might be needed
        this.timeslots = timeslots.sort((a, b) => a.order - b.order);
        this.nonFreeTimeslots = timeslots.filter(t => !t.isFree).sort((a, b) => a.order - b.order);
        this.schedule = {};
        this.facultyWorkload = {};
        this.roomConflicts = {};
        
        console.log("Constructor - Total timeslots:", this.timeslots.length);
        console.log("Constructor - Non-free timeslots:", this.nonFreeTimeslots.length);
    }

    shuffleArray(array) {
        const shuffled = array.slice();
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    getRandomSlotOrder() {
        const combinations = [];
        this.workingDays.forEach(day => {
            // FIX 2: Use non-free timeslots for scheduling
            this.nonFreeTimeslots.forEach(slot => {
                combinations.push({ day, timeSlot: slot });
            });
        });
        return this.shuffleArray(combinations);
    }

    initialize() {
        console.log("Initializing scheduler...");
        
        // Initialize faculty workload tracking
        this.faculty.forEach(f => {
            this.facultyWorkload[f.facultyCode] = {
                name: f.facultyName,
                courses: f.courses,
                scheduledSlots: [],
                totalHours: 0
            };
        });

        // Initialize program schedules
        this.programs.forEach(p => {
            this.schedule[p.programId] = {
                programName: p.programName,
                semester: p.semester,
                section: p.section,
                timetable: this.initializeTimetable()
            };
        });

        // Initialize room conflict tracking
        this.workingDays.forEach(day => {
            this.nonFreeTimeslots.forEach(slot => {
                this.roomConflicts[`${day}-${slot.label}`] = [];
            });
        });
        
        console.log("Initialization complete. Programs:", Object.keys(this.schedule).length);
    }

    initializeTimetable() {
        const timetable = {};
        this.workingDays.forEach(day => {
            timetable[day] = {};
            // FIX 3: Initialize with all timeslots (including free ones) to maintain structure
            this.timeslots.forEach(slot => {
                timetable[day][slot.label] = null;
            });
        });
        return timetable;
    }

    getCoursesForProgram(programId) {
        const program = this.programs.find(p => p.programId === programId);
        if (!program) return [];

        return this.courses.filter(course => {
            // FIX 4: Handle both array and string cases
            if (Array.isArray(course.courseFor)) {
                return course.courseFor.includes(programId);
            }
            return false;
        });
    }

    findBestFaculty(courseCode) {
        const availableFaculty = this.faculty.filter(f => {
            // FIX 5: Proper course matching
            return Array.isArray(f.courses) && f.courses.includes(courseCode);
        });

        if (availableFaculty.length === 0) {
            console.warn(`No faculty found for course: ${courseCode}`);
            return null;
        }

        return availableFaculty.reduce((best, current) => {
            const bestLoad = this.facultyWorkload[best.facultyCode].totalHours;
            const currentLoad = this.facultyWorkload[current.facultyCode].totalHours;
            return currentLoad < bestLoad ? current : best;
        });
    }

    isSlotAvailable(programId, day, timeSlot, classesNeeded) {
        const schedule = this.schedule[programId].timetable;

        if (!schedule[day]) {
            console.error(`Day ${day} not found in schedule for program ${programId}`);
            return false;
        }

        // FIX 6: Find index in nonFreeTimeslots (for scheduling)
        const slotIndex = this.nonFreeTimeslots.findIndex(t => t.label === timeSlot.label);

        if (slotIndex === -1) {
            console.error(`Timeslot ${timeSlot.label} not found`);
            return false;
        }

        // Check if consecutive slots are free
        for (let i = 0; i < classesNeeded && slotIndex + i < this.nonFreeTimeslots.length; i++) {
            const slotLabel = this.nonFreeTimeslots[slotIndex + i].label;
            if (schedule[day][slotLabel] !== null) {
                return false;
            }
        }
        return true;
    }

    isFacultyAvailable(facultyCode, day, timeSlot, classesNeeded) {
        const slotIndex = this.nonFreeTimeslots.findIndex(t => t.label === timeSlot.label);

        if (slotIndex === -1) return false;

        for (let i = 0; i < classesNeeded && slotIndex + i < this.nonFreeTimeslots.length; i++) {
            const checkSlot = `${day}-${this.nonFreeTimeslots[slotIndex + i].label}`;
            if (this.facultyWorkload[facultyCode].scheduledSlots.includes(checkSlot)) {
                return false;
            }
        }
        return true;
    }

    scheduleCourse(programId, course, faculty) {
        const schedule = this.schedule[programId].timetable;
        const classesPerWeek = course.classesPerWeek;
        const courseType = course.classesType;
        let scheduled = 0;

        const slotPool = this.getRandomSlotOrder();

        console.log(`Scheduling ${course.courseCode} for program ${programId} (needs ${classesPerWeek} slots)`);

        for (const { day, timeSlot } of slotPool) {
            if (scheduled >= classesPerWeek) break;

            if (this.isSlotAvailable(programId, day, timeSlot, 1) &&
                this.isFacultyAvailable(faculty.facultyCode, day, timeSlot, 1)) {

                // Schedule the class
                schedule[day][timeSlot.label] = {
                    courseCode: course.courseCode,
                    courseName: course.courseName,
                    faculty: faculty.facultyName,
                    facultyCode: faculty.facultyCode,
                    classType: courseType,
                    creditPoints: course.courseCredit
                };

                // Update faculty workload
                const slotKey = `${day}-${timeSlot.label}`;
                this.facultyWorkload[faculty.facultyCode].scheduledSlots.push(slotKey);
                this.facultyWorkload[faculty.facultyCode].totalHours += 1;

                scheduled++;
                console.log(`✓ Scheduled ${course.courseCode} on ${day} ${timeSlot.label}`);
            }
        }

        if (scheduled < classesPerWeek) {
            console.warn(`⚠ Could only schedule ${scheduled}/${classesPerWeek} classes for ${course.courseCode}`);
        }

        return scheduled === classesPerWeek;
    }

    generateSchedule() {
        console.log("=== Starting Schedule Generation ===");
        console.log("Programs:", this.programs.length);
        console.log("Courses:", this.courses.length);
        console.log("Faculty:", this.faculty.length);
        console.log("Working days:", this.workingDays);
        
        this.initialize();

        // Group programs by semester
        const programsBySemester = {};
        this.programs.forEach(program => {
            if (!programsBySemester[program.semester]) {
                programsBySemester[program.semester] = [];
            }
            programsBySemester[program.semester].push(program);
        });

        // Schedule courses for each program
        const programOrder = this.shuffleArray(this.programs);
        for (const program of programOrder) {
            const courses = this.getCoursesForProgram(program.programId);

            console.log(`\n📚 Program: ${program.programName} (${courses.length} courses)`);

            if (courses.length === 0) {
                console.warn(`⚠ No courses found for program ${program.programId}`);
                continue;
            }

            // Sort courses by classes per week (descending)
            courses.sort((a, b) => b.classesPerWeek - a.classesPerWeek);

            for (const course of courses) {
                const faculty = this.findBestFaculty(course.courseCode);

                if (faculty) {
                    const scheduled = this.scheduleCourse(program.programId, course, faculty);
                } else {
                    console.error(`❌ No faculty found for course ${course.courseCode}`);
                }
            }
        }

        console.log("=== Schedule Generation Complete ===\n");
        return this.getFormattedSchedule();
    }

    getFormattedSchedule() {
        const formattedSchedule = {};

        for (const programId in this.schedule) {
            const program = this.schedule[programId];
            formattedSchedule[programId] = {
                program: `${program.programName} - Semester ${program.semester}, Section ${program.section}`,
                timetable: program.timetable
            };
        }

        return {
            timetable: formattedSchedule,
            facultyWorkload: this.facultyWorkload,
            conflicts: this.detectConflicts()
        };
    }

    detectConflicts() {
        const conflicts = [];

        for (const programId in this.schedule) {
            const timetable = this.schedule[programId].timetable;

            for (const day in timetable) {
                for (const slot in timetable[day]) {
                    const classInfo = timetable[day][slot];
                    if (classInfo && typeof classInfo === 'object') {
                        const slotKey = `${day}-${slot}`;
                        const facultyCode = classInfo.facultyCode;

                        let facultyConflict = 0;
                        for (const pid in this.schedule) {
                            const sched = this.schedule[pid].timetable;
                            if (sched[day] && sched[day][slot] &&
                                typeof sched[day][slot] === 'object' &&
                                sched[day][slot].facultyCode === facultyCode && pid !== programId) {
                                facultyConflict++;
                            }
                        }

                        if (facultyConflict > 0) {
                            conflicts.push({
                                type: 'Faculty Conflict',
                                faculty: classInfo.faculty,
                                course: classInfo.courseCode,
                                time: `${day} ${slot}`,
                                programs: [programId]
                            });
                        }
                    }
                }
            }
        }

        return conflicts;
    }

    getFacultySchedule(facultyCode) {
        const facultySchedule = {};
        const faculty = this.faculty.find(f => f.facultyCode === facultyCode);

        if (!faculty) return null;

        this.workingDays.forEach(day => {
            facultySchedule[day] = [];

            this.nonFreeTimeslots.forEach(slot => {
                for (const programId in this.schedule) {
                    const classInfo = this.schedule[programId].timetable[day][slot.label];

                    if (classInfo && typeof classInfo === 'object' && classInfo.facultyCode === facultyCode) {
                        facultySchedule[day].push({
                            time: slot.label,
                            course: classInfo.courseCode,
                            program: this.schedule[programId].programName,
                            classType: classInfo.classType
                        });
                    }
                }
            });
        });

        return {
            faculty: faculty.facultyName,
            schedule: facultySchedule
        };
    }

    exportSchedule() {
        return JSON.stringify(this.getFormattedSchedule(), null, 2);
    }
}