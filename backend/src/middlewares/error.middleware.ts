import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { env } from "../config/env";

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const name = error?.name || "";
    const msg = error?.message || "Internal Server Error";

    if (
      name === "MongooseServerSelectionError" ||
      name === "MongoNetworkError" ||
      name === "MongoTimeoutError" ||
      msg.includes("ECONNREFUSED") ||
      msg.includes("ENOTFOUND") ||
      msg.includes("buffering timed out")
    ) {
      error = new ApiError(503, `Database not connected or network error: ${msg}`);
    } else if (name === "CastError") {
      error = new ApiError(400, "Invalid record ID format");
    } else if (error?.code === 11000) {
      error = new ApiError(409, "A record with this value already exists");
    } else if (name === "JsonWebTokenError" || name === "TokenExpiredError") {
      error = new ApiError(401, "Invalid or expired authentication token");
    } else {
      const statusCode = error?.statusCode || error?.status || 500;
      error = new ApiError(statusCode, msg, [], err?.stack);
    }
  }

  console.error(`[API Error] ${error.statusCode}: ${error.message}`);

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    ...(error.errors?.length > 0 && { errors: error.errors }),
    ...(env.NODE_ENV === "development" && { stack: error.stack }),
  };

  res.status(error.statusCode).json(response);
};
