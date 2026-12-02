import React from "react";
import { ArrowDownRight, ArrowUpRight, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Skeleton } from "../../../components/ui/Skeleton";
import { EmptyState } from "../../../components/ui/EmptyState";
import { formatCurrency, formatDate } from "../../../lib/utils";
import type { Transaction } from "../../../types/transaction";

interface TransactionListProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onDelete?: (id: string, type: "income" | "expense") => void;
  title?: string;
  action?: React.ReactNode;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  isLoading = false,
  onDelete,
  title = "Recent Activity",
  action,
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8.5 w-8.5 rounded-md" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle>{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <EmptyState
            title="No activity recorded"
            description="Log income or expense entries to start tracking activity."
          />
        ) : (
          <div className="divide-y divide-border">
            {transactions.map((t) => {
              const isIncome = t.type === "income";
              const titleOrSource = isIncome ? t.source : t.title || t.category;
              const dateStr = t.date || t.createdAt;

              return (
                <div
                  key={t._id}
                  className="flex items-center justify-between py-3 group hover:bg-surface/50 px-2 -mx-2 rounded-md transition-colors gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-md border ${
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
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {titleOrSource}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {formatDate(dateStr)}
                        </span>
                        <span className="text-border" aria-hidden="true">•</span>
                        <Badge variant={isIncome ? "income" : "expense"}>
                          {t.category || (isIncome ? "Income" : "Expense")}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-sm font-semibold tracking-tight tabular-nums ${
                        isIncome ? "text-positive" : "text-negative"
                      }`}
                    >
                      {isIncome ? "+" : "-"}{formatCurrency(t.amount)}
                    </span>

                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(t._id, t.type)}
                        aria-label={`Delete ${titleOrSource}`}
                        title="Delete entry"
                        className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 text-muted-foreground hover:text-negative hover:bg-negative-bg rounded-md transition-all cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
