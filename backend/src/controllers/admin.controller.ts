
import { Request, Response } from "express";
import { HTTP_STATUS } from "../constants/httpStatus";
import { MESSAGES } from "../constants/messages";
import { createMechanicService } from "../services/admin.service";

export const createMechanic = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const mechanic = await createMechanicService(req.body);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.ADMIN.MECHANIC_CREATED,
      data: mechanic,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Email already registered") {
      res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: MESSAGES.ADMIN.EMAIL_EXISTS,
      });
      return;
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
