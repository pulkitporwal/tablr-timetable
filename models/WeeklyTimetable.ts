import { WeeklyTimetable } from "@/types";
import mongoose, { Schema } from "mongoose";


const WeeklyTimetableSchema = new Schema<WeeklyTimetable>(
    {
        organisationId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Organisation"
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        documentCreatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        workingDays: {
            type: [String],
            required: true,
            enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        },
        timeslots: [
            {
                timeslotId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "TimeSlot",
                    required: true
                },
                label: {
                    type: String,
                    required: true
                },
                order: {
                    type: Number,
                    required: true
                },
                isFree: {
                    type: Boolean,
                    required: true
                }
            }
        ],
        programCodes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Program",
                required: true
            }
        ],
        courses: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Course",
                required: true
            }
        ],
        faculty: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            }
        ],
        schedule: {
            type: Schema.Types.Mixed,
            required: true
        }
    },
    { timestamps: true }
);

export const WeeklyTimetableModel = (mongoose.models?.WeeklyTimetable) || mongoose.model<WeeklyTimetable>("WeeklyTimetable", WeeklyTimetableSchema);
