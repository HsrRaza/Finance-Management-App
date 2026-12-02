import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ChartContainer } from "../ui/ChartContainer";
import { CustomTooltip } from "./CustomTooltip";
import { useChartTheme } from "./chartTheme";
import type { ChartDataPoint } from "../../types/dashboard";

interface IncomeExpenseAreaChartProps {
  data: ChartDataPoint[];
  isLoading?: boolean;
  title?: string;
  period?: string;
  onPeriodChange?: (period: string) => void;
}

export const IncomeExpenseAreaChart: React.FC<IncomeExpenseAreaChartProps> = ({
  data = [],
  isLoading = false,
  title = "Cash Flow Trend",
  period,
  onPeriodChange,
}) => {
  const chartTheme = useChartTheme();
  const isEmpty = !data || data.length === 0;

  return (
    <ChartContainer
      title={title}
      description="Daily income vs. expense velocity"
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyTitle="No cash flow data"
      emptyDescription="Add income or expense entries to plot cash flow over time."
      actions={
        onPeriodChange && period ? (
          <div
            className="inline-flex rounded-md bg-surface p-0.5 border border-border"
            role="group"
            aria-label="Chart time range"
          >
            {["7d", "30d", "60d", "12m"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPeriodChange(p)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-sm transition-colors cursor-pointer ${
                  period === p
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-secondary-foreground hover:text-foreground"
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        ) : undefined
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 2" vertical={false} stroke={chartTheme.gridStroke} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: chartTheme.tickFill }}
            tickFormatter={(str) => {
              const date = new Date(str);
              return isNaN(date.getTime()) ? str : `${date.getMonth() + 1}/${date.getDate()}`;
            }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: chartTheme.tickFill }}
            tickFormatter={(val) => `$${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="income"
            name="Income"
            stroke={chartTheme.incomeColor}
            strokeWidth={2}
            fillOpacity={0.1}
            fill={chartTheme.incomeColor}
          />
          <Area
            type="monotone"
            dataKey="expense"
            name="Expense"
            stroke={chartTheme.expenseColor}
            strokeWidth={2}
            fillOpacity={0.1}
            fill={chartTheme.expenseColor}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};
