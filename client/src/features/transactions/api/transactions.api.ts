import axiosInstance from "../../../lib/axios";
import type { Transaction, TransactionFilters } from "../../../types/transaction";
import type { PaginatedResponse } from "../../../types/common";
import { getIncomesApi } from "../../income/api/income.api";
import { getExpensesApi } from "../../expenses/api/expense.api";

export const getTransactionsApi = async (
  filters?: TransactionFilters
): Promise<PaginatedResponse<Transaction>> => {
  try {
    const params = new URLSearchParams();
    if (filters?.type && filters.type !== "all") params.append("type", filters.type);
    if (filters?.category) params.append("category", filters.category);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.sortOrder) params.append("sortOrder", filters.sortOrder);
    if (filters?.page) params.append("page", String(filters.page));
    if (filters?.limit) params.append("limit", String(filters.limit));

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await axiosInstance.get(`/transactions${queryString}`);

    if (response.data?.data?.items) {
      return response.data.data;
    }
  } catch {
    // Fallback: merge incomes and expenses client-side
  }

  const [incomes, expenses] = await Promise.all([getIncomesApi(), getExpensesApi()]);
  let combined: Transaction[] = [...incomes, ...expenses];

  if (filters?.type && filters.type !== "all") {
    combined = combined.filter((t) => t.type === filters.type);
  }

  if (filters?.search) {
    const searchLower = filters.search.toLowerCase();
    combined = combined.filter((t) => {
      const titleOrSource = t.type === "income" ? t.source : t.title || t.category;
      return (
        titleOrSource.toLowerCase().includes(searchLower) ||
        t.category?.toLowerCase().includes(searchLower)
      );
    });
  }

  if (filters?.startDate) {
    const startMs = new Date(filters.startDate).getTime();
    combined = combined.filter((t) => new Date(t.date || t.createdAt).getTime() >= startMs);
  }

  if (filters?.endDate) {
    const endMs = new Date(`${filters.endDate}T23:59:59`).getTime();
    combined = combined.filter((t) => new Date(t.date || t.createdAt).getTime() <= endMs);
  }

  const sortOrder = filters?.sortOrder === "asc" ? 1 : -1;
  combined.sort(
    (a, b) =>
      (new Date(a.date || a.createdAt).getTime() - new Date(b.date || b.createdAt).getTime()) *
      sortOrder
  );

  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const startIndex = (page - 1) * limit;
  const items = combined.slice(startIndex, startIndex + limit);

  return {
    items,
    total: combined.length,
    page,
    limit,
    totalPages: Math.ceil(combined.length / limit) || 1,
  };
};
