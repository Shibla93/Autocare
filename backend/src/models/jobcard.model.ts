import mongoose, { Schema, Document, Types } from "mongoose";

export type JobCardStatus = "assigned" | "inProgress" | "completed";

export interface IJobCardPart {
  name: string;
  quantity: number;
  unitPricePaise: number;
}

export interface IJobCard extends Document {
  booking: Types.ObjectId;
  mechanic: Types.ObjectId;
  status: JobCardStatus;
  workDescription: string;
  mechanicNotes: string;
  laborChargePaise: number;
  parts: IJobCardPart[];
  createdAt: Date;
  updatedAt: Date;
}

const partSchema = new Schema<IJobCardPart>(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPricePaise: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const jobCardSchema = new Schema<IJobCard>(
  {
    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },
    mechanic: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["assigned", "inProgress", "completed"],
      default: "assigned",
      index: true,
    },
    workDescription: { type: String, trim: true, default: "" },
    mechanicNotes: { type: String, trim: true, default: "" },
    laborChargePaise: { type: Number, default: 0, min: 0 },
    parts: { type: [partSchema], default: [] },
  },
  { timestamps: true }
);

const JobCardModel = mongoose.model<IJobCard>("JobCard", jobCardSchema);

export default JobCardModel;