import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import mongoose from "mongoose";

import { env } from "./config/env";
import { connectDB } from "./config/db";
import { ApiError } from "./utils/ApiError";
import { globalLimiter } from "./middlewares/rateLimit.middleware";
import { errorHandler } from "./middlewares/error.middleware";

import authRouter from "./routes/auth.routes";
import incomeRoutes from "./routes/income.routes";
import expenseRoutes from "./routes/expense.routes";
import transactionRoutes from "./routes/transaction.routes";
import dashBoardRoutes from "./routes/dashboard.routes";

const app: Application = express();
app.set("trust proxy", 1);

// Security middlewares
app.use(helmet());

const allowedOrigins = [
  env.CLIENT_URL,
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(process.env.VERCEL_BRANCH_URL
    ? [`https://${process.env.VERCEL_BRANCH_URL}`]
    : []),
  ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
    : []),
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(globalLimiter);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Health Check (reports DB status without crashing)
app.get(["/health", "/api/health"], (_req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: "OK",
    db: dbConnected ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB is connected before handling API routes (for serverless environments)
app.use("/api/v1", async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err: any) {
    next(
      new ApiError(
        503,
        `Database not connected or network error: ${err?.message || "Unable to reach MongoDB"}`
      )
    );
  }
});

// API Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/income", incomeRoutes);
app.use("/api/v1/expense", expenseRoutes);
app.use("/api/v1/transactions", transactionRoutes);
app.use("/api/v1/dashboard", dashBoardRoutes);

// Static file uploads
app.use("/public", express.static(path.join(__dirname, "public")));

// Central Error Handler Middleware
app.use(errorHandler);

export { app };
export default app;