import React, { useMemo, useState } from "react";
import { Plus, Download, Search, Trash2 } from "lucide-react";
import { useExpenses } from "../features/expenses/hooks/useExpenses";
import { downloadExpenseExcelApi } from "../features/expenses/api/expense.api";
import { AddTransactionModal } from "../features/transactions/components/AddTransactionModal";
import { PageHeader } from "../components/ui/PageHeader";
import { StatDisplay } from "../components/ui/StatDisplay";
import { DataTable, type DataTableColumn } from "../components/ui/DataTable";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { DatePicker } from "../components/ui/DatePicker";
import { ErrorState } from "../components/ui/ErrorState";
import { formatCurrency, formatDate } from "../lib/utils";
import type { ExpenseItem } from "../types/transaction";
import { toast } from "sonner";

export const ExpensePage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "amount-desc" | "amount-asc">("date-desc");

  const { expenses, isLoading, isError, error, refetch, deleteExpense } = useExpenses();

  const categories = useMemo(() => {
    const unique = Array.from(new Set(expenses.map((e) => e.category).filter(Boolean)));
    return unique.sort();
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = expenses.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (q) {
        const matchCat = item.category.toLowerCase().includes(q);
        const matchTitle = item.title?.toLowerCase().includes(q) ?? false;
        if (!matchCat && !matchTitle) return false;
      }
      const itemTime = new Date(item.date || item.createdAt).getTime();
      if (startDate && itemTime < new Date(startDate).getTime()) return false;
      if (endDate && itemTime > new Date(`${endDate}T23:59:59`).getTime()) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "amount-desc") return Number(b.amount) - Number(a.amount);
      if (sortBy === "amount-asc") return Number(a.amount) - Number(b.amount);
      const tA = new Date(a.date || a.createdAt).getTime();
      const tB = new Date(b.date || b.createdAt).getTime();
      return sortBy === "date-asc" ? tA - tB : tB - tA;
    });
  }, [expenses, search, categoryFilter, startDate, endDate, sortBy]);

  const totalExpense = filteredExpenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const avgExpense = filteredExpenses.length > 0 ? totalExpense / filteredExpenses.length : 0;

  const handleDownloadExcel = async () => {
    try {
      const blob = await downloadExpenseExcelApi();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Expense_Report.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Expense statement exported");
    } catch {
      toast.error("Failed to export Excel report");
    }
  };

  const columns: DataTableColumn<ExpenseItem>[] = [
    {
      key: "title",
      header: "Description",
      render: (item) => (
        <div className="font-semibold text-foreground">{item.title || item.category}</div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (item) => <Badge variant="expense">{item.category}</Badge>,
    },
    {
      key: "date",
      header: "Date",
      render: (item) => (
        <span className="text-xs text-secondary-foreground tabular-nums">
          {formatDate(item.date || item.createdAt)}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (item) => (
        <span className="font-semibold text-negative tabular-nums">
          -{formatCurrency(Number(item.amount))}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (item) => (
        <button
          type="button"
          onClick={() => deleteExpense(item._id)}
          aria-label={`Delete ${item.title || item.category}`}
          title="Delete expense record"
          className="p-1.5 rounded-md text-muted-foreground hover:text-negative hover:bg-negative-bg transition-colors cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Outflow & Spending"
        title="Expense Log"
        description="Analyze spending categories, filter outflows, and export statements."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleDownloadExcel}>
              <Download className="h-3.5 w-3.5" />
              Export Excel
            </Button>
            <Button variant="danger" size="sm" onClick={() => setIsModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Expense
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState
          title="Unable to load expense records"
          message={error || "Failed to fetch expense entries."}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatDisplay
              label="Total Outflow"
              value={totalExpense}
              tone="negative"
              deltaLabel={`${filteredExpenses.length} matching entries`}
              isLoading={isLoading}
            />
            <StatDisplay
              label="Recorded Entries"
              value={filteredExpenses.length}
              format="number"
              deltaLabel="in current view"
              isLoading={isLoading}
            />
            <StatDisplay
              label="Average Entry"
              value={avgExpense}
              tone="negative"
              deltaLabel="per expense record"
              isLoading={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-lg border border-border bg-card">
            <div className="lg:col-span-2">
              <Input
                placeholder="Search category or description..."
                aria-label="Search expenses"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={[
                { label: "All categories", value: "all" },
                ...categories.map((c) => ({ label: c, value: c })),
              ]}
            />
            <DatePicker
              aria-label="Start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <div className="flex gap-2">
              <DatePicker
                aria-label="End date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              <Select
                aria-label="Sort expenses"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                options={[
                  { label: "Newest", value: "date-desc" },
                  { label: "Oldest", value: "date-asc" },
                  { label: "Highest $", value: "amount-desc" },
                  { label: "Lowest $", value: "amount-asc" },
                ]}
              />
            </div>
          </div>

          <DataTable
            data={filteredExpenses}
            columns={columns}
            keyExtractor={(item) => item._id}
            isLoading={isLoading}
            emptyTitle="No expense records found"
            emptyDescription="Add an expense entry or clear your active filters."
            emptyAction={
              <Button variant="danger" size="sm" onClick={() => setIsModalOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Add Expense
              </Button>
            }
          />
        </>
      )}

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultType="expense"
      />
    </div>
  );
};

export default ExpensePage;
