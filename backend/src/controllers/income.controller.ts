import { Request, Response } from "express";
import { IncomeService } from "../services/income.service";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { buildWorkbookBuffer } from "../utils/excel";

export const addIncome = asyncHandler(async (req: Request, res: Response) => {
  const income = await IncomeService.addIncome(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, income, "Income added successfully"));
});

export const getAllIncome = asyncHandler(async (req: Request, res: Response) => {
  const incomes = await IncomeService.getIncomes(req.user._id);
  res.status(200).json(new ApiResponse(200, incomes, "Income list fetched successfully"));
});

export const deleteIncome = asyncHandler(async (req: Request, res: Response) => {
  const income = await IncomeService.deleteIncome(req.user._id, req.params.id);
  res.status(200).json(new ApiResponse(200, income, "Income deleted successfully"));
});

export const downloadIncomeExecel = asyncHandler(async (req: Request, res: Response) => {
  const incomes = await IncomeService.getIncomes(req.user._id);
  const rows = incomes.map((item) => ({
    Source: item.source,
    Category: item.category || "Income",
    Amount: item.amount,
    Date: item.date ? new Date(item.date).toISOString().split("T")[0] : "",
  }));

  const buffer = buildWorkbookBuffer(rows, "Income");
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader("Content-Disposition", 'attachment; filename="Income_Report.xlsx"');
  res.status(200).send(buffer);
});
