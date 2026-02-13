import { Permissions } from "@/types";
import mongoose, { Schema, Document } from "mongoose";

const PermissionSchema = new Schema<Permissions>({
    name: {
        type: String,
        required: true,
        trim: true
    },
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        index: true
    },
    description: {
        type: String,
        trim: true
    },
    subscriptionPlan: {
        type: [String],
    },
    category: {
        type: String,
        trim: true
    },
}, { timestamps: true });

export const PermissionModel = mongoose.models?.Permission || mongoose.model<Permissions>("Permission", PermissionSchema);
