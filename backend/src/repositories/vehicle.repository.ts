


import { Types } from "mongoose";
import VehicleModel, { type IVehicle } from "../models/vehicle.model";
import type { FuelType } from "../models/vehicle.model";


export interface VehicleUpdateData {
  registrationNumber?: string;
  make?: string;
  model?: string;
  year?: number;
  fuelType?: FuelType;
}

export const createVehicle = async (
  vehicleData: Partial<IVehicle>
): Promise<IVehicle> => {
  return await VehicleModel.create(vehicleData);
};

export const findVehiclesByOwner = async (
  ownerId: string | Types.ObjectId
): Promise<IVehicle[]> => {
  return await VehicleModel.find({
    owner: ownerId,
    isDeleted: false,
  }).sort({ createdAt: -1 });
};
export const findVehicleByRegistration = async (
  ownerId: string | Types.ObjectId,
  registrationNumber: string
): Promise<IVehicle | null> => {
  return await VehicleModel.findOne({
    owner: ownerId,
    registrationNumber: registrationNumber.trim().toUpperCase(),
    isDeleted: false,
  });
};

export const softDeleteVehicle = async (
  vehicleId: string,
  ownerId: string | Types.ObjectId
): Promise<IVehicle | null> => {
  return await VehicleModel.findOneAndUpdate(
    { _id: vehicleId, owner: ownerId, isDeleted: false },
    { isDeleted: true },
    { new: true }
  );
};


export const updateVehicleById = async (
  vehicleId: string,
  ownerId: string | Types.ObjectId,
  updateData: VehicleUpdateData
): Promise<IVehicle | null> => {
  return await VehicleModel.findOneAndUpdate(
    { _id: vehicleId, owner: ownerId, isDeleted: false },
    { $set: updateData },
    { new: true, runValidators: true }
  );
};
export const findVehicleByIdAndOwner = async (
  vehicleId: string,
  ownerId: string | Types.ObjectId
): Promise<IVehicle | null> => {
  return await VehicleModel.findOne({
    _id: vehicleId,
    owner: ownerId,
    isDeleted: false,
  });
};