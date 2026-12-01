
import express, { Application, Request, Response } from "express";
import { HTTP_STATUS } from "./constants/httpStatus";
import { MESSAGES } from "./constants/messages";
import authRoutes from "./routes/auth.route";
import customerRoutes from "./routes/customer.route";
import adminRoutes from "./routes/admin.route";
import mechanicRoutes from "./routes/mechanic.route";
import cors from "cors";
const app: Application = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/mechanic", mechanicRoutes);

app.get("/", (req: Request, res: Response) => {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: MESSAGES.COMMON.SERVER_RUNNING,
  });
});

export default app;
