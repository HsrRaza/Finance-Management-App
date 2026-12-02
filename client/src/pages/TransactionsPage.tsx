import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Plus, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useTransactions } from "../features/transactions/hooks/useTransactions";
import { AddTransactionModal } from "../features/transactions/components/AddTransactionModal";
import { PageHeader } from "../components/ui/PageHeader";
import { DataTable, type DataTableColumn } from "../components/ui/DataTable";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { DatePicker } from "../components/ui/DatePicker";
import { ErrorState } from "../components/ui/ErrorState";
import { useDebounce } from "../hooks/useDebounce";
import { formatCurrency, formatDate } from "../lib/utils";
import type { Transaction } from "../types/transaction";

export const TransactionsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  return <TransactionsLedger key={urlSearch} initialSearch={urlSearch} />;
};

const TransactionsLedger: React.FC<{ initialSearch: string }> = ({ initialSearch }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [type, setType] = useState<"all" | "income" | "expense">("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 250);

  const { data, isLoading, isError, error, refetch } = useTransactions({
    search: debouncedSearch || undefined,
    type,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    sortOrder,
    page,
    limit: 12,
  });

  const transactions = data?.items || [];
  const totalPages = data?.totalPages || 1;

  const columns: DataTableColumn<Transaction>[] = [
    {
      key: "entry",
      header: "Entry",
      render: (t) => {
        const isIncome = t.type === "income";
        const label = isIncome ? t.source : t.title || t.category;
        return (
          <div className="flex items-center gap-3">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                isIncome
                  ? "bg-positive-bg text-positive border-positive/25"
                  : "bg-negative-bg text-negative border-negative/25"
              }`}
            >
              {isIncome ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
            </div>
            <span className="font-semibold text-foreground">{label}</span>
          </div>
        );
      },
    },
    {
      key: "type",
      header: "Type",
      render: (t) => (
        <Badge variant={t.type === "income" ? "income" : "expense"}>
          {t.type === "income" ? "Income" : "Expense"}
        </Badge>
      ),
    },
    {
      key: "category",
      header: "Category / Source",
      render: (t) => (
        <span className="text-xs text-secondary-foreground">
          {t.type === "income" ? t.source : t.category}
        </span>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (t) => (
        <span className="text-xs text-secondary-foreground tabular-nums">
          {formatDate(t.date || t.createdAt)}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (t) => {
        const isIncome = t.type === "income";
        return (
          <span
            className={`font-semibold tabular-nums ${
              isIncome ? "text-positive" : "text-negative"
            }`}
          >
            {isIncome ? "+" : "-"}
            {formatCurrency(t.amount)}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Central Ledger"
        title="Transaction History"
        description={`Unified chronological record of all inflows and outflows (${data?.total ?? 0} total).`}
        actions={
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Record Entry
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-lg border border-border bg-card">
        <div className="lg:col-span-2">
          <Input
            placeholder="Search source, category, or description..."
            aria-label="Search transactions"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            icon={<Search className="h-4 w-4" />}
          />
        </div>

        <Select
          aria-label="Filter by transaction type"
          value={type}
          onChange={(e) => {
            setType(e.target.value as "all" | "income" | "expense");
            setPage(1);
          }}
          options={[
            { label: "All types", value: "all" },
            { label: "Income only", value: "income" },
            { label: "Expenses only", value: "expense" },
          ]}
        />

        <DatePicker
          aria-label="Start date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(1);
          }}
        />

        <div className="flex gap-2">
          <DatePicker
            aria-label="End date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
          />
          <Select
            aria-label="Sort order"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value as "desc" | "asc");
              setPage(1);
            }}
            options={[
              { label: "Newest", value: "desc" },
              { label: "Oldest", value: "asc" },
            ]}
          />
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="Unable to load transactions"
          message={error instanceof Error ? error.message : "Failed to fetch transaction ledger."}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <DataTable
            data={transactions}
            columns={columns}
            keyExtractor={(t) => t._id}
            isLoading={isLoading}
            emptyTitle="No matching transactions"
            emptyDescription="Adjust your search or date filters, or record a new transaction."
          />

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-secondary-foreground tabular-nums">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default TransactionsPage;
