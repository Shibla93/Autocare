import mongoose, { Schema, Document, Types } from "mongoose";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";

export interface IBooking extends Document {
  customer: Types.ObjectId;
  vehicle: Types.ObjectId;
  serviceType: string;
  complaint: string;
  scheduledAt: Date;
  status: BookingStatus;
  cancelReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    vehicle: {
      type: Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },

    serviceType: {
      type: String,
      required: true,
      trim: true,
    },

    complaint: {
      type: String,
      trim: true,
      default: "",
    },

    scheduledAt: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected", "cancelled", "completed"],
      default: "pending",
      index: true,
    },

    cancelReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const BookingModel = mongoose.model<IBooking>("Booking", bookingSchema);

export default BookingModel;