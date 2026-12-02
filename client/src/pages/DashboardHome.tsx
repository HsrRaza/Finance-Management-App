import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowUpRight } from "lucide-react";
import { useDashboardData } from "../features/dashboard/hooks/useDashboardData";
import { TransactionList } from "../features/transactions/components/TransactionList";
import { AddTransactionModal } from "../features/transactions/components/AddTransactionModal";
import { IncomeExpenseAreaChart } from "../components/charts/IncomeExpenseAreaChart";
import { CategoryPieChart } from "../components/charts/CategoryPieChart";
import { MonthlyBarChart } from "../components/charts/MonthlyBarChart";
import { PageHeader } from "../components/ui/PageHeader";
import { StatDisplay } from "../components/ui/StatDisplay";
import { ErrorState } from "../components/ui/ErrorState";
import { Button } from "../components/ui/Button";

export const DashboardHome: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState<"income" | "expense">("expense");
  const [period, setPeriod] = useState<string>("30d");

  const { data, isLoading, isError, error, refetch } = useDashboardData(period);

  const openModal = (type: "income" | "expense") => {
    setModalDefaultType(type);
    setModalOpen(true);
  };

  const netCashFlow = (data?.totalIncome ?? 0) - (data?.totalExpense ?? 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Financial Statement"
        title="Overview & Cash Flow"
        description="Real-time summary of your balances, inflows, and spending distribution."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => openModal("income")}>
              <Plus className="h-3.5 w-3.5" />
              Add Income
            </Button>
            <Button variant="primary" size="sm" onClick={() => openModal("expense")}>
              <Plus className="h-3.5 w-3.5" />
              Add Expense
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState
          title="Unable to load dashboard"
          message={error instanceof Error ? error.message : "Failed to fetch dashboard metrics."}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatDisplay
              label="Net Balance"
              value={data?.totalBalance ?? 0}
              delta={data?.balanceTrend ?? data?.balanceChangePercentage}
              deltaLabel="vs prev period"
              isLoading={isLoading}
            />
            <StatDisplay
              label="Total Income"
              value={data?.totalIncome ?? 0}
              delta={data?.incomeTrend ?? data?.incomeChangePercentage}
              deltaLabel="vs prev period"
              tone="positive"
              isLoading={isLoading}
            />
            <StatDisplay
              label="Total Expenses"
              value={data?.totalExpense ?? 0}
              delta={data?.expenseTrend ?? data?.expenseChangePercentage}
              deltaLabel="vs prev period"
              tone="negative"
              isLoading={isLoading}
            />
            <StatDisplay
              label="Net Cash Flow"
              value={netCashFlow}
              tone={netCashFlow >= 0 ? "positive" : "negative"}
              deltaLabel="all-time net"
              isLoading={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <IncomeExpenseAreaChart
                data={data?.chartData || []}
                isLoading={isLoading}
                period={period}
                onPeriodChange={setPeriod}
              />
            </div>
            <div className="lg:col-span-1">
              <CategoryPieChart
                data={data?.categoryBreakdown || []}
                isLoading={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-1">
              <MonthlyBarChart
                data={
                  data?.monthlyData?.map((m) => ({
                    date: m.month,
                    income: m.income,
                    expense: m.expense,
                  })) ||
                  data?.chartData ||
                  []
                }
                isLoading={isLoading}
              />
            </div>
            <div className="lg:col-span-2">
              <TransactionList
                transactions={data?.recentTransactions || []}
                isLoading={isLoading}
                title="Recent Ledger Entries"
                action={
                  <Link
                    to="/dashboard/transactions"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    View all
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            </div>
          </div>
        </>
      )}

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultType={modalDefaultType}
      />
    </div>
  );
};

export default DashboardHome;
