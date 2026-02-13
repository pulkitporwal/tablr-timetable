import mongoose, { Schema } from "mongoose";
import type { Organisation } from "@/types";
import bcrypt from "bcryptjs";

const OrganisationSchema = new Schema<Organisation>(
    {
        name: { type: String, required: true, index: true },
        phone: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
        website: { type: String },
        address: {
            street: String,
            city: String,
            state: String,
            country: String
        },
        logo: { type: String },
        isVerified: { type: Boolean, default: false },
        password: { type: String, required: true },
        subscriptionPlan: {
            type: String,
            enum: ["free", "basic", "premium", "enterprise"],
            required: true
        },
        subscriptionExpiry: { type: Date },
        permissions: [{ type: Schema.Types.ObjectId, ref: "Permission" }],
        settings: {
            timezone: { type: String, required: true },
            academicYearStart: { type: Date },
            academicYearEnd: { type: Date },
            workingDays: {
                type: [String],
                enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                required: true
            }
        }
    },
    { timestamps: true }
);

OrganisationSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 12);
    }
});


export const OrganisationModel =
    (mongoose.models?.Organisation ) ||
    mongoose.model<Organisation>("Organisation", OrganisationSchema);
