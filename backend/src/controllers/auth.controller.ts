
import { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/httpStatus";
import { MESSAGES } from "../constants/messages";
import { registerUser, loginUser } from "../services/auth.service";
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const newUser = await registerUser(req.body);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.AUTH.REGISTER_SUCCESS,
      data: newUser,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Email already registered") {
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

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await loginUser(req.body);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.LOGIN_SUCCESS,
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Invalid email or password") {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.AUTH.INVALID_CREDENTIALS,
        });
        return;
      }

      if (error.message === "Account is blocked") {
        res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: "Account is blocked",
        });
        return;
      }
    }

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR,
    });
  }
};
