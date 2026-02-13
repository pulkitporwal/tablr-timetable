
import { Course } from "@/types";
import mongoose, { Schema } from "mongoose";

const CourseSchema = new Schema<Course>(
    {
        organisationId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Organisation"
        },
        courseCode: {
            type: String,
            required: true,
            trim: true,
            uppercase: true
        },
        courseName: {
            type: String,
            required: true,
            trim: true
        },
        programs: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Program"
                }
            ],
            default: []
        },
        faculty: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User"
                }
            ],
            default: []
        },
        programCodes: {
            type: [String],
            default: [],
            set: (codes: string[]) =>
                Array.isArray(codes)
                    ? codes.map(code => (typeof code === "string" ? code.toUpperCase() : code)).filter(Boolean)
                    : []
        },
        classesType: {
            type: String,
            required: true,
            enum: ["lecture", "tutorial", "lab"]
        },
        credits: {
            type: Number,
            required: true,
            min: [1, "Credits must be at least 1"]
        },
        classesCount: {
            type: Number,
            required: true,
            min: [1, "Classes count must be at least 1"]
        },
        documentCreatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        }
    },
    { timestamps: true }
);

// 🔥 Make courseCode unique per organisation
CourseSchema.index(
  { organisationId: 1, courseCode: 1 },
  { unique: true }
);

export const CourseModel = (mongoose.models?.Course) || mongoose.model<Course>("Course", CourseSchema);
