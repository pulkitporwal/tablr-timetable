import { Program } from "@/types";
import mongoose, { Schema } from "mongoose";

const ProgramSchema = new Schema<Program>(
  {
    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Organisation"
    },

    programCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },

    programName: {
      type: String,
      required: true,
      trim: true
    },

    semester: {
      type: String,
      required: true,
      trim: true
    },

    section: {
      type: String,
      required: true,
      trim: true
    },

    department: {
      type: String,
      required: true,
      trim: true
    },

    studentCount: {
      type: Number,
      required: true,
      min: [1, "Student count must be at least 1"]
    },

    documentCreatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User"
    }
  },
  { timestamps: true }
);

// 🔥 Make programCode unique per organisation
ProgramSchema.index(
  { organisationId: 1, programCode: 1 },
  { unique: true }
);

export const ProgramModel =
  mongoose.models?.Program || mongoose.model<Program>("Program", ProgramSchema);
