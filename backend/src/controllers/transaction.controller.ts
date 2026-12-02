import { Request, Response } from "express";
import { TransactionService, type TransactionQueryParams } from "../services/transaction.service";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";

export const getTransactions = asyncHandler(async (req: Request, res: Response) => {
  const query = (res.locals.validatedQuery ?? req.query) as TransactionQueryParams;
  const result = await TransactionService.getTransactions(req.user._id, query);
  res.status(200).json(new ApiResponse(200, result, "Transactions retrieved successfully"));
});
