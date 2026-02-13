import { TimeSlot } from "@/types";
import mongoose, { Schema } from "mongoose";

const TimeSlotSchema = new Schema<TimeSlot>(
  {
    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Organisation"
    },
    label: {
      type: String,
      required: true,
      trim: true
    },
    isFree: {
      type: Boolean,
      required: true,
      default: false
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: [1, "Duration must be more than 0 minutes"]
    },
    order: {
      type: Number,
      required: true,
      min: 0
    },
    documentCreatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User"
    }
  },
  { timestamps: true }
);

// 🔥 Make label unique per organisation
TimeSlotSchema.index({ organisationId: 1, label: 1 }, { unique: true });


export const TimeSlotModel = (mongoose.models?.TimeSlot) || mongoose.model<TimeSlot>("TimeSlot", TimeSlotSchema);
