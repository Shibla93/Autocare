import api from "./api";
import type {
  AddBookingData,
  AddBookingResponse,
  CancelBookingData,
  CancelBookingResponse,
  GetBookingsResponse,
} from "../types/booking.types";

export const addBooking = async (
  data: AddBookingData
): Promise<AddBookingResponse> => {
  const response = await api.post<AddBookingResponse>(
    "/customer/bookings",
    data
  );

  return response.data;
};

export const getMyBookings = async (): Promise<GetBookingsResponse> => {
  const response = await api.get<GetBookingsResponse>("/customer/bookings");

  return response.data;
};
export const cancelBooking = async (
  bookingId: string,
  data: CancelBookingData = {}
): Promise<CancelBookingResponse> => {
  const response = await api.patch<CancelBookingResponse>(
    `/customer/bookings/${bookingId}/cancel`,
    data
  );

  return response.data;
};