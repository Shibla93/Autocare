
import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { authorize } from "../middlewares/authorizeMiddleware";
import { validate } from "../middlewares/validate.middleware";
import { updateJobStatusSchema } from "../validations/booking.validation";
import {
  getMyJobsController,
  updateJobStatusController,
} from "../controllers/jobcard.controller";

const router = Router();

router.get(
  "/dashboard",
  authenticate,
  authorize("MECHANIC"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Mechanic Dashboard",
      user: req.user,
    });
  }
);
router.get(
  "/jobs",
  authenticate,
  authorize("MECHANIC"),
  getMyJobsController
);

router.patch(
  "/jobs/:id/status",
  authenticate,
  authorize("MECHANIC"),
  validate(updateJobStatusSchema),
  updateJobStatusController
);
export default router;
