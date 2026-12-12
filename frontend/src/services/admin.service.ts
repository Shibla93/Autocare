import api from "./api";
import type {
  BookingStatus,
  GetAdminBookingsResponse,
  UpdateBookingStatusResponse,
} from "../types/booking.types";
import type {
  CreateMechanicData,
  CreateMechanicResponse,
} from "../types/mechanic.types";
import type {
  AssignMechanicData,
  GetMechanicsResponse,
  JobStatusResponse,
} from "../types/jobcard.types";
export const getAllBookings = async (
  status?: BookingStatus
): Promise<GetAdminBookingsResponse> => {
  const response = await api.get<GetAdminBookingsResponse>("/admin/bookings", {
    params: status ? { status } : undefined,
  });

  return response.data;
};

export const confirmBooking = async (
  bookingId: string
): Promise<UpdateBookingStatusResponse> => {
  const response = await api.patch<UpdateBookingStatusResponse>(
    `/admin/bookings/${bookingId}/confirm`
  );

  return response.data;
};

export const rejectBooking = async (
  bookingId: string
): Promise<UpdateBookingStatusResponse> => {
  const response = await api.patch<UpdateBookingStatusResponse>(
    `/admin/bookings/${bookingId}/reject`
  );

  return response.data;
};
export const createMechanic = async (
  data: CreateMechanicData
): Promise<CreateMechanicResponse> => {
  const response = await api.post<CreateMechanicResponse>(
    "/admin/mechanics",
    data
  );

  return response.data;
};
export const getMechanics = async (): Promise<GetMechanicsResponse> => {
  const response = await api.get<GetMechanicsResponse>("/admin/mechanics");

  return response.data;
};

export const assignMechanic = async (
  data: AssignMechanicData
): Promise<JobStatusResponse> => {
  const response = await api.post<JobStatusResponse>("/admin/job-cards", data);

  return response.data;
};