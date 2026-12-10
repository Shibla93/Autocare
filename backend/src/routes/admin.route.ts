import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { authorize } from "../middlewares/authorizeMiddleware";
import { createMechanic } from "../controllers/admin.controller";
import { validate } from "../middlewares/validate.middleware";
import { createMechanicSchema } from "../validations/auth.validation";
import { assignMechanicSchema } from "../validations/booking.validation";
import {
  assignMechanicController,
  getMechanicsController,
} from "../controllers/jobcard.controller";
import {
  confirmBookingController,
  getAllBookingsController,
  rejectBookingController,
} from "../controllers/booking.controller";
const router = Router();

router.get(
  "/dashboard",
  authenticate,
  authorize("SERVICE_CENTER_ADMIN"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Admin Dashboard",
      user: req.user,
    });
  }
);

router.post(
  "/mechanics",
  authenticate,
  authorize("SERVICE_CENTER_ADMIN"),
  validate(createMechanicSchema),
  createMechanic
);
router.get(
  "/bookings",
  authenticate,
  authorize("SERVICE_CENTER_ADMIN"),
  getAllBookingsController
);

router.patch(
  "/bookings/:id/confirm",
  authenticate,
  authorize("SERVICE_CENTER_ADMIN"),
  confirmBookingController
);

router.patch(
  "/bookings/:id/reject",
  authenticate,
  authorize("SERVICE_CENTER_ADMIN"),
  rejectBookingController
);
router.get(
  "/mechanics",
  authenticate,
  authorize("SERVICE_CENTER_ADMIN"),
  getMechanicsController
);

router.post(
  "/job-cards",
  authenticate,
  authorize("SERVICE_CENTER_ADMIN"),
  validate(assignMechanicSchema),
  assignMechanicController
);
export default router;