import { createBooking,  findBookingsByCustomer, } from "../repositories/booking.repository";
import { findVehicleByIdAndOwner } from "../repositories/vehicle.repository";
import type { IBooking } from "../models/booking.model";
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