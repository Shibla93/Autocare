import api from "./api";
import type {
  AddBookingData,
  AddBookingResponse,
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