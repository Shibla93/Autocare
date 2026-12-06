import { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/httpStatus";
import { MESSAGES } from "../constants/messages";
import { addVehicle, getMyVehicles,  deleteVehicle, updateVehicle, } from "../services/vehicle.service";

export const addVehicleController = async (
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

    const vehicle = await addVehicle(userId, req.body);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.VEHICLE.ADDED,
      data: vehicle,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === MESSAGES.VEHICLE.ALREADY_EXISTS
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
export const getMyVehiclesController = async (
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

    const vehicles = await getMyVehicles(userId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.VEHICLE.RETRIEVED,
      data: vehicles,
    });
  } catch (error) {
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
export const deleteVehicleController = async (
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

    await deleteVehicle(String(req.params.id), userId);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.VEHICLE.DELETED,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === MESSAGES.VEHICLE.NOT_FOUND ||
        error.name === "CastError")
    ) {
      res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: MESSAGES.VEHICLE.NOT_FOUND,
      });
      return;
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
export const updateVehicleController = async (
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

    const vehicle = await updateVehicle(
      String(req.params.id),
      userId,
      req.body
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.VEHICLE.UPDATED,
      data: vehicle,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === MESSAGES.VEHICLE.NOT_FOUND ||
        error.name === "CastError")
    ) {
      res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: MESSAGES.VEHICLE.NOT_FOUND,
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === MESSAGES.VEHICLE.ALREADY_EXISTS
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