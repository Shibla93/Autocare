export type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";

export interface BookingVehicle {
  _id: string;
  registrationNumber: string;
  make: string;
  model: string;
}

export interface Booking {
  _id: string;
  vehicle: BookingVehicle;
  serviceType: string;
  complaint: string;
  scheduledAt: string;
  status: BookingStatus;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddBookingData {
  vehicleId: string;
  serviceType: string;
  complaint?: string;
  scheduledAt: string;
}

export interface AddBookingResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    status: BookingStatus;
  };
}

export interface GetBookingsResponse {
  success: boolean;
  message: string;
  data: Booking[];
}
export interface CancelBookingData {
  reason?: string;
}

export interface CancelBookingResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    status: BookingStatus;
  };
}