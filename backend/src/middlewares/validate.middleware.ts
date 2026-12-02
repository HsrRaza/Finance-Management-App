import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError";

export const validate = (schema: ZodSchema, source: "body" | "query" | "params" = "body") => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req[source]);
      if (source === "body") {
        req.body = parsed;
      } else if (source === "query") {
        res.locals.validatedQuery = parsed;
      } else if (source === "params") {
        res.locals.validatedParams = parsed;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        }));
        next(new ApiError(400, "Validation failed", issues));
      } else {
        next(error);
      }
    }
  };
};

export const validateObjectId = (paramName: string = "id") => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const value = req.params[paramName];
    if (!value || !mongoose.Types.ObjectId.isValid(value)) {
      return next(new ApiError(400, `Invalid ${paramName} parameter`));
    }
    next();
  };
};
