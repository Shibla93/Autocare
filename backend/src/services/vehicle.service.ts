import {
  createVehicle,
  findVehicleByRegistration,
  findVehiclesByOwner,
  softDeleteVehicle,
  updateVehicleById,
} from "../repositories/vehicle.repository";
import type { VehicleUpdateData } from "../repositories/vehicle.repository";
import type { FuelType, IVehicle } from "../models/vehicle.model";
import { MESSAGES } from "../constants/messages";
interface AddVehicleData {
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType: FuelType;
}

export const addVehicle = async (
  ownerId: string,
  vehicleData: AddVehicleData
): Promise<IVehicle> => {
  const existingVehicle = await findVehicleByRegistration(
    ownerId,
    vehicleData.registrationNumber
  );

  if (existingVehicle) {
        throw new Error(MESSAGES.VEHICLE.ALREADY_EXISTS);
  }

  return await createVehicle({
    ...vehicleData,
    owner: ownerId as unknown as IVehicle["owner"],
  });
};
export const getMyVehicles = async (
  ownerId: string
): Promise<IVehicle[]> => {
  return await findVehiclesByOwner(ownerId);
};

export const deleteVehicle = async (
  vehicleId: string,
  ownerId: string
): Promise<void> => {
  const deletedVehicle = await softDeleteVehicle(vehicleId, ownerId);

  if (!deletedVehicle) {
    throw new Error(MESSAGES.VEHICLE.NOT_FOUND);
  }
};
export const updateVehicle = async (
  vehicleId: string,
  ownerId: string,
  updateData: VehicleUpdateData
): Promise<IVehicle> => {
  if (updateData.registrationNumber) {
    const existingVehicle = await findVehicleByRegistration(
      ownerId,
      updateData.registrationNumber
    );

    if (existingVehicle && String(existingVehicle._id) !== vehicleId) {
      throw new Error(MESSAGES.VEHICLE.ALREADY_EXISTS);
    }
  }

  const updatedVehicle = await updateVehicleById(
    vehicleId,
    ownerId,
    updateData
  );

  if (!updatedVehicle) {
    throw new Error(MESSAGES.VEHICLE.NOT_FOUND);
  }

  return updatedVehicle;
};