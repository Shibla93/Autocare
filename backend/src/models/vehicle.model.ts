import mongoose, { Schema, Document, Types } from "mongoose";

export type FuelType = "petrol" | "diesel" | "electric" | "hybrid" | "cng";

export interface IVehicle extends Document {
  owner: Types.ObjectId;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType: FuelType;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const vehicleSchema = new Schema<IVehicle>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    registrationNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    make: {
      type: String,
      required: true,
      trim: true,
    },

    model: {
      type: String,
      required: true,
      trim: true,
    },

    year: {
      type: Number,
      required: true,
    },

    fuelType: {
      type: String,
      enum: ["petrol", "diesel", "electric", "hybrid", "cng"],
      required: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const VehicleModel = mongoose.model<IVehicle>("Vehicle", vehicleSchema);

export default VehicleModel;