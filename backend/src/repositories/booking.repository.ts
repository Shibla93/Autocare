import { Types } from "mongoose";
import BookingModel, { type IBooking } from "../models/booking.model";

export const createBooking = async (
  bookingData: Partial<IBooking>
): Promise<IBooking> => {
  return await BookingModel.create(bookingData);
};

export const findBookingsByCustomer = async (
  customerId: string | Types.ObjectId
): Promise<IBooking[]> => {
  return await BookingModel.find({ customer: customerId })
    .populate("vehicle", "registrationNumber make model")
    .sort({ createdAt: -1 });
};
