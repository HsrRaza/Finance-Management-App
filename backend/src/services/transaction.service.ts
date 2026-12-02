import mongoose from "mongoose";
import { Income } from "../models/income.model";
import { Expense } from "../models/expense.model";

export interface TransactionQueryParams {
  type?: "all" | "income" | "expense";
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseEndDate(dateStr: string): Date {
  // Include the entire day when a YYYY-MM-DD date string is provided.
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return new Date(`${dateStr}T23:59:59.999Z`);
  }
  return new Date(dateStr);
}

export class TransactionService {
  static async getTransactions(userId: string, query: TransactionQueryParams) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const type = query.type || "all";
    const sortOrder = query.sortOrder === "asc" ? 1 : -1;
    const sortBy = query.sortBy === "amount" ? "amount" : "date";
    const userObjId = new mongoose.Types.ObjectId(userId);

    const dateFilter: Record<string, unknown> = {};
    if (query.startDate || query.endDate) {
      const range: Record<string, Date> = {};
      if (query.startDate) range.$gte = new Date(query.startDate);
      if (query.endDate) range.$lte = parseEndDate(query.endDate);
      dateFilter.date = range;
    }

    const safeSearch = query.search ? escapeRegex(query.search.trim()) : "";

    const fetchIncomes =
      type === "all" || type === "income"
        ? (() => {
            const incomeQuery: Record<string, unknown> = { userId: userObjId, ...dateFilter };
            if (query.category && type === "income") {
              incomeQuery.source = query.category;
            }
            if (safeSearch) {
              incomeQuery.$or = [
                { source: { $regex: safeSearch, $options: "i" } },
                { category: { $regex: safeSearch, $options: "i" } },
              ];
            }
            return Income.find(incomeQuery)
              .select("_id source category amount date icon createdAt")
              .lean();
          })()
        : Promise.resolve([]);

    const fetchExpenses =
      type === "all" || type === "expense"
        ? (() => {
            const expenseQuery: Record<string, unknown> = { userId: userObjId, ...dateFilter };
            if (query.category) {
              expenseQuery.category = query.category;
            }
            if (safeSearch) {
              expenseQuery.$or = [
                { category: { $regex: safeSearch, $options: "i" } },
                { title: { $regex: safeSearch, $options: "i" } },
              ];
            }
            return Expense.find(expenseQuery)
              .select("_id title category amount date icon createdAt")
              .lean();
          })()
        : Promise.resolve([]);

    const [rawIncomes, rawExpenses] = await Promise.all([fetchIncomes, fetchExpenses]);

    const incomes = rawIncomes.map((inc) => ({
      ...inc,
      type: "income" as const,
      title: inc.source,
    }));

    const expenses = rawExpenses.map((exp) => ({
      ...exp,
      type: "expense" as const,
      title: exp.title || exp.category,
    }));

    let combined = [...incomes, ...expenses];

    if (query.category && type === "all") {
      combined = combined.filter(
        (t) =>
          (t.type === "expense" && t.category === query.category) ||
          (t.type === "income" && t.source === query.category)
      );
    }

    combined.sort((a, b) => {
      if (sortBy === "amount") {
        return (Number(a.amount) - Number(b.amount)) * sortOrder;
      }
      const dateA = new Date(a.date || (a as { createdAt?: Date }).createdAt || 0).getTime();
      const dateB = new Date(b.date || (b as { createdAt?: Date }).createdAt || 0).getTime();
      return (dateA - dateB) * sortOrder;
    });

    const total = combined.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = combined.slice(startIndex, startIndex + limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages,
    };
  }
}
