import { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/httpStatus";
import { MESSAGES } from "../constants/messages";
import {
  addBooking,
  cancelBooking,
  confirmBooking,
  getAllBookings,
  getMyBookings,
  rejectBooking,
} from "../services/booking.service";
import type { BookingStatus } from "../models/booking.model";

export const addBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
      });
      return;
    }

    const booking = await addBooking(userId, req.body);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.BOOKING.CREATED,
      data: booking,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === MESSAGES.BOOKING.PAST_DATE
    ) {
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === MESSAGES.BOOKING.VEHICLE_NOT_FOUND
    ) {
      res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
export const getMyBookingsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
      });
      return;
    }

    const bookings = await getMyBookings(userId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.BOOKING.RETRIEVED,
      data: bookings,
    });
  } catch (error) {
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
export const cancelBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
      });
      return;
    }

    const booking = await cancelBooking(
      String(req.params.id),
      userId,
      req.body?.reason
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.BOOKING.CANCELLED,
      data: { _id: booking._id, status: booking.status },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "CastError") {
      res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: MESSAGES.BOOKING.NOT_FOUND,
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === MESSAGES.BOOKING.CANNOT_CANCEL
    ) {
      res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
const BOOKING_STATUSES: BookingStatus[] = [
  "pending",
  "confirmed",
  "rejected",
  "cancelled",
  "completed",
];

export const getAllBookingsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const statusQuery = req.query.status;
    let status: BookingStatus | undefined;

    if (statusQuery !== undefined) {
      if (
        typeof statusQuery !== "string" ||
        !BOOKING_STATUSES.includes(statusQuery as BookingStatus)
      ) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BOOKING.INVALID_STATUS,
        });
        return;
      }

      status = statusQuery as BookingStatus;
    }

    const bookings = await getAllBookings(status);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.BOOKING.RETRIEVED,
      data: bookings,
    });
  } catch (error) {
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
export const confirmBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await confirmBooking(String(req.params.id));

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.BOOKING.CONFIRMED,
      data: { _id: booking._id, status: booking.status },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "CastError") {
      res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: MESSAGES.BOOKING.NOT_FOUND,
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === MESSAGES.BOOKING.CANNOT_UPDATE
    ) {
      res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};

export const rejectBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await rejectBooking(String(req.params.id));

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.BOOKING.REJECTED,
      data: { _id: booking._id, status: booking.status },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "CastError") {
      res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: MESSAGES.BOOKING.NOT_FOUND,
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === MESSAGES.BOOKING.CANNOT_UPDATE
    ) {
      res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};