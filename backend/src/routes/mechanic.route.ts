
import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware";
import { authorize } from "../middlewares/authorizeMiddleware";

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

export default router;
