import mongoose, { Document } from "mongoose";

export type MongooseObjectId = mongoose.Types.ObjectId;
export type MongooseDocument<T> = mongoose.Document & T;
export type MongooseModel<T> = mongoose.Model<MongooseDocument<T>>;

export interface User extends Document {
    name: string;
    email: string;
    password: string;
    phone?: string;
    dob?: Date;
    profilePhoto?: string;
    designation?: string;
    role: 'student' | 'faculty' | 'teacher' | 'admin' | 'staff' | 'hoi';
    organisationId?: MongooseObjectId | null;
    permissions: MongooseObjectId[];
    organisationStatus: 'pending' | 'active' | 'suspended';
    isVerified: boolean;
    verificationToken?: string;
    courses?: MongooseObjectId[];
    resetPasswordToken?: string;
    resetPasswordExpiry?: Date;
    lastLogin?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface Organisation {
    _id: MongooseObjectId;
    name: string;
    phone: string;
    email: string;
    website?: string;
    address?: {
        street?: string;
        city?: string;
        state?: string;
        country?: string;
    }
    logo?: string;
    isVerified: boolean;
    password: string;
    resetPasswordToken?: string;
    resetPasswordExpiry?: Date;
    subscriptionPlan: 'free' | 'basic' | 'premium' | 'enterprise';
    subscriptionExpiry?: Date;
    permissions: MongooseObjectId[];
    settings: {
        timezone: string;
        academicYearStart?: Date;
        academicYearEnd?: Date;
        workingDays: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[];
    }
    createdAt: Date;
    updatedAt: Date;
}

export interface Permissions extends Document {
    _id: MongooseObjectId;
    code: string;
    name: string;
    category?: string;
    subscriptionPlan: ('free' | 'basic' | 'premium' | 'enterprise')[];
    description?: string;
}

export interface Program extends Document {
    organisationId: MongooseObjectId;
    programCode: string;
    programName: string;
    semester: string;
    section: string;
    department: string;
    studentCount: number;
    documentCreatedBy: MongooseObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export interface TimeSlot extends Document {
    organisationId: MongooseObjectId;
    label: string;
    isFree: boolean;
    durationMinutes: number;
    order: number;
    documentCreatedBy: MongooseObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export interface Course extends Document {
    organisationId: MongooseObjectId;
    courseCode: string;
    courseName: string;
    programs: (MongooseObjectId | Program)[];
    program?: MongooseObjectId | Program;
    programCodes: string[];
    faculty: (MongooseObjectId | User)[];
    classesType: ("lecture" | "tutorial" | "lab");
    credits: number;
    classesCount: number;
    documentCreatedBy: MongooseObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export type WorkingDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'

export interface TimetableClassInfo {
    courseCode: string;
    courseName: string;
    faculty: string;
    facultyCode: string;
    classType: 'lecture' | 'lab' | 'tutorial';
}

export interface TimetableProgramEntry {
    program: string;
    timetable: Record<WorkingDay, Record<string, TimetableClassInfo | null>>;
}

export interface TimetableFacultyWorkloadEntry {
    name: string;
    scheduledSlots: number;
    totalHours: number;
    courses?: string[];
}

export interface WeeklyTimetableSchedule {
    timetable: Record<string, TimetableProgramEntry>;
    facultyWorkload: Record<string, TimetableFacultyWorkloadEntry>;
}

export interface WeeklyTimetable extends Document {
    _id: MongooseObjectId;
    organisationId: MongooseObjectId;
    documentCreatedBy: MongooseObjectId;
    name: string;
    description: string;
    workingDays: WorkingDay[];
    timeslots: { label: string; startTime: string; endTime: string; order: number; isFree: boolean; timeslotId?: MongooseObjectId }[]
    programCodes: MongooseObjectId[];
    courses: MongooseObjectId[];
    faculty: MongooseObjectId[];
    schedule: WeeklyTimetableSchedule;
    updateCount: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface HolidaysGroup extends Document {
    name: String;
    description: String;
    year: Number;
    holidays: [{
        name: String,
        date: Date,
        type: 'holiday' | 'dayOff' | 'both'
    }]
}

export interface MonthlyTimetable extends Document {
    name: String;
    description: String;
    month: Number;
    year: Number;
    organisationId: MongooseObjectId;
    documentCreatedBy: MongooseObjectId;
    cancelledClasses: [];
    holidaysAndDaysOff: HolidaysGroup;
    createdAt: Date;
    updatedAt: Date;
}
