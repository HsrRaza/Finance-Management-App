import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { ChartContainer } from "../ui/ChartContainer";
import { CustomTooltip } from "./CustomTooltip";
import { useChartTheme } from "./chartTheme";
import type { ChartDataPoint } from "../../types/dashboard";

interface MonthlyBarChartProps {
  data: ChartDataPoint[];
  isLoading?: boolean;
  title?: string;
}

export const MonthlyBarChart: React.FC<MonthlyBarChartProps> = ({
  data = [],
  isLoading = false,
  title = "Monthly Comparison",
}) => {
  const chartTheme = useChartTheme();
  const isEmpty = !data || data.length === 0;

  return (
    <ChartContainer
      title={title}
      description="12-month inflow vs. outflow"
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyTitle="No monthly data"
      emptyDescription="Monthly bars will render as transaction history grows."
      heightClass="h-[280px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 2" vertical={false} stroke={chartTheme.gridStroke} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: chartTheme.tickFill }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: chartTheme.tickFill }}
            tickFormatter={(val) => `$${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: "10px", fontSize: "12px", color: chartTheme.tickFill }}
            iconType="square"
          />
          <Bar
            dataKey="income"
            name="Income"
            fill={chartTheme.incomeColor}
            radius={[3, 3, 0, 0]}
            maxBarSize={24}
          />
          <Bar
            dataKey="expense"
            name="Expense"
            fill={chartTheme.expenseColor}
            radius={[3, 3, 0, 0]}
            maxBarSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};
