import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { authorize } from "../middlewares/authorizeMiddleware";
import { validate } from "../middlewares/validate.middleware";
import { addVehicleSchema,  updateVehicleSchema, } from "../validations/vehicle.validation";
import {
  addBookingSchema,
  cancelBookingSchema,
} from "../validations/booking.validation";
import {
  addBookingController,
  cancelBookingController,
  getMyBookingsController,
} from "../controllers/booking.controller";
import {
  addVehicleController,
  getMyVehiclesController,
    deleteVehicleController,
      updateVehicleController,
} from "../controllers/vehicle.controller";
const router = Router();

router.get(
  "/dashboard",
  authenticate,
  authorize("CUSTOMER"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Customer Dashboard",
      user: req.user,
    });
  }
);
router.post(
  "/vehicles",
  authenticate,
  authorize("CUSTOMER"),
  validate(addVehicleSchema),
  addVehicleController
);

router.get(
  "/vehicles",
  authenticate,
  authorize("CUSTOMER"),
  getMyVehiclesController
);
router.delete(
  "/vehicles/:id",
  authenticate,
  authorize("CUSTOMER"),
  deleteVehicleController
);
router.patch(
  "/vehicles/:id",
  authenticate,
  authorize("CUSTOMER"),
  validate(updateVehicleSchema),
  updateVehicleController
);
router.post(
  "/bookings",
  authenticate,
  authorize("CUSTOMER"),
  validate(addBookingSchema),
  addBookingController
);

router.get(
  "/bookings",
  authenticate,
  authorize("CUSTOMER"),
  getMyBookingsController
);
router.patch(
  "/bookings/:id/cancel",
  authenticate,
  authorize("CUSTOMER"),
  validate(cancelBookingSchema),
  cancelBookingController
);
export default router;