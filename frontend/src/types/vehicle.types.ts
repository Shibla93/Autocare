export type FuelType = "petrol" | "diesel" | "electric" | "hybrid" | "cng";

export interface Vehicle {
  _id: string;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType: FuelType;
  createdAt: string;
  updatedAt: string;
}

export interface AddVehicleData {
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType: FuelType;
}

export interface AddVehicleResponse {
  success: boolean;
  message: string;
  data: Vehicle;
}

export interface GetVehiclesResponse {
  success: boolean;
  message: string;
  data: Vehicle[];
}
export interface DeleteVehicleResponse {
  success: boolean;
  message: string;
}
export type UpdateVehicleData = AddVehicleData;

export type UpdateVehicleResponse = AddVehicleResponse;