import { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/httpStatus";
import { MESSAGES } from "../constants/messages";
import {
  assignMechanic,
  getMechanics,
  getMyJobs,
  updateJobStatus,
} from "../services/jobcard.service";

const NOT_FOUND_MESSAGES: string[] = [
  MESSAGES.BOOKING.NOT_FOUND,
  MESSAGES.JOBCARD.MECHANIC_NOT_FOUND,
];

const CONFLICT_MESSAGES: string[] = [
  MESSAGES.JOBCARD.BOOKING_NOT_CONFIRMED,
  MESSAGES.JOBCARD.ALREADY_ASSIGNED,
  MESSAGES.JOBCARD.INVALID_TRANSITION,
];

const handleError = (error: unknown, res: Response): void => {
  if (
    error instanceof Error &&
    (error.name === "CastError" || NOT_FOUND_MESSAGES.includes(error.message))
  ) {
    res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message:
        error.name === "CastError"
          ? MESSAGES.JOBCARD.NOT_FOUND
          : error.message,
    });
    return;
  }

  if (error instanceof Error && CONFLICT_MESSAGES.includes(error.message)) {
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
};

export const getMechanicsController = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const mechanics = await getMechanics();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ADMIN.MECHANICS_RETRIEVED,
      data: mechanics,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const assignMechanicController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const jobCard = await assignMechanic(req.body);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.JOBCARD.CREATED,
      data: { _id: jobCard._id, status: jobCard.status },
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const getMyJobsController = async (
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

    const jobs = await getMyJobs(userId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.JOBCARD.RETRIEVED,
      data: jobs,
    });
  } catch (error) {
    handleError(error, res);
  }
};

export const updateJobStatusController = async (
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

    const { status, mechanicNotes } = req.body;

    const job = await updateJobStatus(
      String(req.params.id),
      userId,
      status,
      mechanicNotes
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message:
        status === "inProgress"
          ? MESSAGES.JOBCARD.STARTED
          : MESSAGES.JOBCARD.COMPLETED,
      data: { _id: job._id, status: job.status },
    });
  } catch (error) {
    handleError(error, res);
  }
};