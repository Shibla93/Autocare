import type { JobCardStatus } from "./jobcard.types";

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
export interface BookingCustomer {
  _id: string;
  username: string;
  email: string;
  mobilenumber: string;
}

// export interface AdminBooking {
//   _id: string;
//   customer: BookingCustomer;
//   vehicle: BookingVehicle;
//   serviceType: string;
//   complaint: string;
//   scheduledAt: string;
//   status: BookingStatus;
//   createdAt: string;
//   updatedAt: string;
// }
export interface AdminJobCardSummary {
  _id: string;
  status: JobCardStatus;
  mechanicName: string;
}

export interface AdminBooking {
  _id: string;
  customer: BookingCustomer;
  vehicle: BookingVehicle;
  serviceType: string;
  complaint: string;
  scheduledAt: string;
  status: BookingStatus;
  jobCard: AdminJobCardSummary | null;
  createdAt: string;
  updatedAt: string;
}
export interface GetAdminBookingsResponse {
  success: boolean;
  message: string;
  data: AdminBooking[];
}

export type UpdateBookingStatusResponse = CancelBookingResponse;