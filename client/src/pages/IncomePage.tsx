import React, { useMemo, useState } from "react";
import { Plus, Download, Search, Trash2 } from "lucide-react";
import { useIncomes } from "../features/income/hooks/useIncomes";
import { downloadIncomeExcelApi } from "../features/income/api/income.api";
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
import type { IncomeItem } from "../types/transaction";
import { toast } from "sonner";

export const IncomePage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "amount-desc" | "amount-asc">("date-desc");

  const { incomes, isLoading, isError, error, refetch, deleteIncome } = useIncomes();

  const sources = useMemo(() => {
    const unique = Array.from(new Set(incomes.map((i) => i.source).filter(Boolean)));
    return unique.sort();
  }, [incomes]);

  const filteredIncomes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = incomes.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (q && !item.source.toLowerCase().includes(q)) return false;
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
  }, [incomes, search, sourceFilter, startDate, endDate, sortBy]);

  const totalIncome = filteredIncomes.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const avgIncome = filteredIncomes.length > 0 ? totalIncome / filteredIncomes.length : 0;

  const handleDownloadExcel = async () => {
    try {
      const blob = await downloadIncomeExcelApi();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Income_Report.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Income statement exported");
    } catch {
      toast.error("Failed to export Excel report");
    }
  };

  const columns: DataTableColumn<IncomeItem>[] = [
    {
      key: "source",
      header: "Source",
      render: (item) => (
        <div className="font-semibold text-foreground">{item.source}</div>
      ),
    },
    {
      key: "category",
      header: "Classification",
      render: (item) => <Badge variant="income">{item.category || "Income"}</Badge>,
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
        <span className="font-semibold text-positive tabular-nums">
          +{formatCurrency(Number(item.amount))}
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
          onClick={() => deleteIncome(item._id)}
          aria-label={`Delete ${item.source}`}
          title="Delete income record"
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
        eyebrow="Revenue & Inflow"
        title="Income Ledger"
        description="Track, filter, and export all recorded income streams."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleDownloadExcel}>
              <Download className="h-3.5 w-3.5" />
              Export Excel
            </Button>
            <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Income
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState
          title="Unable to load income records"
          message={error || "Failed to fetch income entries."}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatDisplay
              label="Total Inflow"
              value={totalIncome}
              tone="positive"
              deltaLabel={`${filteredIncomes.length} matching entries`}
              isLoading={isLoading}
            />
            <StatDisplay
              label="Recorded Entries"
              value={filteredIncomes.length}
              format="number"
              deltaLabel="in current view"
              isLoading={isLoading}
            />
            <StatDisplay
              label="Average Entry"
              value={avgIncome}
              tone="positive"
              deltaLabel="per income record"
              isLoading={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-lg border border-border bg-card">
            <div className="lg:col-span-2">
              <Input
                placeholder="Search income source..."
                aria-label="Search income source"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              options={[
                { label: "All sources", value: "all" },
                ...sources.map((s) => ({ label: s, value: s })),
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
                aria-label="Sort income"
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
            data={filteredIncomes}
            columns={columns}
            keyExtractor={(item) => item._id}
            isLoading={isLoading}
            emptyTitle="No income records found"
            emptyDescription="Add an income entry or clear your active filters."
            emptyAction={
              <Button size="sm" onClick={() => setIsModalOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Add Income
              </Button>
            }
          />
        </>
      )}

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultType="income"
      />
    </div>
  );
};

export default IncomePage;
