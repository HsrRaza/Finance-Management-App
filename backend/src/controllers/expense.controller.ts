import { Request, Response } from "express";
import { ExpenseService } from "../services/expense.service";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { buildWorkbookBuffer } from "../utils/excel";

export const addExpense = asyncHandler(async (req: Request, res: Response) => {
  const expense = await ExpenseService.addExpense(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, expense, "Expense added successfully"));
});

export const getExpenses = asyncHandler(async (req: Request, res: Response) => {
  const expenses = await ExpenseService.getExpenses(req.user._id);
  res.status(200).json(new ApiResponse(200, expenses, "Expense list fetched successfully"));
});

export const deleteExpense = asyncHandler(async (req: Request, res: Response) => {
  const expense = await ExpenseService.deleteExpense(req.user._id, req.params.id);
  res.status(200).json(new ApiResponse(200, expense, "Expense deleted successfully"));
});

export const downloadExcel = asyncHandler(async (req: Request, res: Response) => {
  const expenses = await ExpenseService.getExpenses(req.user._id);
  const rows = expenses.map((item) => ({
    Description: item.title || item.category,
    Category: item.category,
    Amount: item.amount,
    Date: item.date ? new Date(item.date).toISOString().split("T")[0] : "",
  }));

  const buffer = buildWorkbookBuffer(rows, "Expenses");
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader("Content-Disposition", 'attachment; filename="Expense_Report.xlsx"');
  res.status(200).send(buffer);
});
