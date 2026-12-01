
import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../constants/httpStatus";

type UserRole = "SERVICE_CENTER_ADMIN" | "MECHANIC" | "CUSTOMER";

export const authorize = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: "Access denied",
      });
      return;
    }

    next();
  };
};
