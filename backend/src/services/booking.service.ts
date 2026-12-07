import {
  cancelPendingBooking,
  createBooking,
  findAllBookings,
  findBookingsByCustomer,
  updatePendingBookingStatus,
} from "../repositories/booking.repository";
import { findVehicleByIdAndOwner } from "../repositories/vehicle.repository";
import type { BookingStatus, IBooking } from "../models/booking.model";
import { MESSAGES } from "../constants/messages";

interface AddBookingData {
  vehicleId: string;
  serviceType: string;
  complaint?: string;
  scheduledAt: string;
}

export const addBooking = async (
  customerId: string,
  bookingData: AddBookingData
): Promise<IBooking> => {
  const scheduledDate = new Date(bookingData.scheduledAt);

  if (scheduledDate.getTime() <= Date.now()) {
    throw new Error(MESSAGES.BOOKING.PAST_DATE);
  }

  const vehicle = await findVehicleByIdAndOwner(
    bookingData.vehicleId,
    customerId
  );

  if (!vehicle) {
    throw new Error(MESSAGES.BOOKING.VEHICLE_NOT_FOUND);
  }

  return await createBooking({
    customer: customerId as unknown as IBooking["customer"],
    vehicle: vehicle._id as IBooking["vehicle"],
    serviceType: bookingData.serviceType,
    complaint: bookingData.complaint ?? "",
    scheduledAt: scheduledDate,
  });
};
export const getMyBookings = async (
  customerId: string
): Promise<IBooking[]> => {
  return await findBookingsByCustomer(customerId);
};
export const cancelBooking = async (
  bookingId: string,
  customerId: string,
  reason?: string
): Promise<IBooking> => {
  const cancelledBooking = await cancelPendingBooking(
    bookingId,
    customerId,
    reason
  );

  if (!cancelledBooking) {
    throw new Error(MESSAGES.BOOKING.CANNOT_CANCEL);
  }

  return cancelledBooking;
};
export const getAllBookings = async (
  status?: BookingStatus
): Promise<IBooking[]> => {
  return await findAllBookings(status);
};

export const confirmBooking = async (bookingId: string): Promise<IBooking> => {
  const booking = await updatePendingBookingStatus(bookingId, "confirmed");

  if (!booking) {
    throw new Error(MESSAGES.BOOKING.CANNOT_UPDATE);
  }

  return booking;
};

export const rejectBooking = async (bookingId: string): Promise<IBooking> => {
  const booking = await updatePendingBookingStatus(bookingId, "rejected");

  if (!booking) {
    throw new Error(MESSAGES.BOOKING.CANNOT_UPDATE);
  }

  return booking;
};