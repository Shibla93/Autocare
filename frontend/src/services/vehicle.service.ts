import api from "./api";
import type {
  AddVehicleData,
  AddVehicleResponse,
    DeleteVehicleResponse,
  GetVehiclesResponse,
   UpdateVehicleData,
  UpdateVehicleResponse,
} from "../types/vehicle.types";

export const addVehicle = async (
  data: AddVehicleData
): Promise<AddVehicleResponse> => {
  const response = await api.post<AddVehicleResponse>(
    "/customer/vehicles",
    data
  );

  return response.data;
};

export const getMyVehicles = async (): Promise<GetVehiclesResponse> => {
  const response = await api.get<GetVehiclesResponse>("/customer/vehicles");

  return response.data;
};
export const deleteVehicle = async (
  vehicleId: string
): Promise<DeleteVehicleResponse> => {
  const response = await api.delete<DeleteVehicleResponse>(
    `/customer/vehicles/${vehicleId}`
  );

  return response.data;
};
export const updateVehicle = async (
  vehicleId: string,
  data: UpdateVehicleData
): Promise<UpdateVehicleResponse> => {
  const response = await api.patch<UpdateVehicleResponse>(
    `/customer/vehicles/${vehicleId}`,
    data
  );

  return response.data;
};