import mongoose, { Schema } from "mongoose";
import type { User } from "@/types";
import bcrypt from "bcryptjs";

const UserSchema = new Schema<User>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
        password: { type: String, required: true },
        phone: { type: String },
        dob: { type: Date },
        profilePhoto: { type: String },
        designation: { type: String },
        role: {
            type: String,
            enum: ["student", "faculty", "teacher", "admin", "staff", "hoi"],
            required: true
        },
        organisationId: { type: Schema.Types.ObjectId, ref: "Organisation", default: null },
        permissions: [{ type: Schema.Types.ObjectId, ref: "Permission" }],
        organisationStatus: {
            type: String,
            enum: ["pending", "active", "suspended"],
            default: "pending"
        },
        courses: {
            type: [{ type: Schema.Types.ObjectId, ref: "Course" }],
            default: undefined
        },
        isVerified: { type: Boolean, default: false },
        verificationToken: { type: String },
        resetPasswordToken: { type: String },
        resetPasswordExpiry: { type: Date },
        lastLogin: { type: Date }
    },
    { timestamps: true }
);

UserSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 12);
    }
});

export const UserModel =
    (mongoose.models?.User) ||
    mongoose.model<User>("User", UserSchema);
