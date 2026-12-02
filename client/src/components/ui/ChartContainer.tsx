import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./Card";
import { Skeleton } from "./Skeleton";
import { EmptyState } from "./EmptyState";
import { cn } from "../../lib/utils";

interface ChartContainerProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  heightClass?: string;
  children: React.ReactNode;
  className?: string;
}

export const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  description,
  actions,
  isLoading = false,
  isEmpty = false,
  emptyTitle = "No chart data available",
  emptyDescription = "Data will appear here once transactions are recorded.",
  heightClass = "h-[300px]",
  children,
  className,
}) => {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className={cn("w-full flex items-center justify-center", heightClass)}>
            <Skeleton className="h-full w-full rounded-md" />
          </div>
        ) : isEmpty ? (
          <div className={cn("w-full flex items-center justify-center", heightClass)}>
            <EmptyState title={emptyTitle} description={emptyDescription} />
          </div>
        ) : (
          <div className={cn("w-full", heightClass)}>{children}</div>
        )}
      </CardContent>
    </Card>
  );
};
