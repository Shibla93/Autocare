import { Types } from "mongoose";
import BookingModel, {
  type BookingStatus,
  type IBooking,
} from "../models/booking.model";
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
export const cancelPendingBooking = async (
  bookingId: string,
  customerId: string | Types.ObjectId,
  reason?: string
): Promise<IBooking | null> => {
  return await BookingModel.findOneAndUpdate(
    { _id: bookingId, customer: customerId, status: "pending" },
    { status: "cancelled", cancelReason: reason },
    { new: true }
  );
};
export const findAllBookings = async (
  status?: BookingStatus
): Promise<IBooking[]> => {
  const filter = status ? { status } : {};

  return await BookingModel.find(filter)
    .populate("customer", "username email mobilenumber")
    .populate("vehicle", "registrationNumber make model")
    .sort({ createdAt: -1 });
};
export const updatePendingBookingStatus = async (
  bookingId: string,
  newStatus: "confirmed" | "rejected"
): Promise<IBooking | null> => {
  return await BookingModel.findOneAndUpdate(
    { _id: bookingId, status: "pending" },
    { status: newStatus },
    { new: true }
  );
};
export const findBookingById = async (
  bookingId: string
): Promise<IBooking | null> => {
  return await BookingModel.findById(bookingId);
};

export const markBookingCompleted = async (
  bookingId: string | Types.ObjectId
): Promise<IBooking | null> => {
  return await BookingModel.findOneAndUpdate(
    { _id: bookingId, status: "confirmed" },
    { status: "completed" },
    { new: true }
  );
};