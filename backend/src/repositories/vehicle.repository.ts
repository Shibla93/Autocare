


import { Types } from "mongoose";
import VehicleModel, { type IVehicle } from "../models/vehicle.model";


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
