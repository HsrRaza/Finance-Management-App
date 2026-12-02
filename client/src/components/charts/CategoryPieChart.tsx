import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { ChartContainer } from "../ui/ChartContainer";
import { useChartTheme } from "./chartTheme";
import { formatCurrency } from "../../lib/utils";
import type { CategorySummary } from "../../types/dashboard";

interface CategoryPieChartProps {
  data: CategorySummary[];
  isLoading?: boolean;
  title?: string;
}

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({
  data = [],
  isLoading = false,
  title = "Spending Breakdown",
}) => {
  const chartTheme = useChartTheme();
  const isEmpty = !data || data.length === 0;

  return (
    <ChartContainer
      title={title}
      description="Allocation by expense category"
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyTitle="No spending categories"
      emptyDescription="Log categorized expenses to analyze spending distribution."
      heightClass="h-auto min-h-[300px]"
    >
      <div className="space-y-4">
        <div className="h-[190px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={2}
                dataKey="amount"
                nameKey="category"
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={chartTheme.palette[index % chartTheme.palette.length]}
                    stroke={chartTheme.cardBg}
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(val) => formatCurrency(Number(val || 0))}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderRadius: "6px",
                  border: "1px solid var(--border)",
                  color: "var(--foreground)",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
                itemStyle={{ color: "var(--foreground)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs pt-3 border-t border-border">
          {data.slice(0, 6).map((item, index) => {
            const color = chartTheme.palette[index % chartTheme.palette.length];
            return (
              <div key={item.category} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate text-secondary-foreground font-medium">
                    {item.category}
                  </span>
                </div>
                <span className="font-semibold text-foreground tabular-nums">
                  {item.percentage}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </ChartContainer>
  );
};
