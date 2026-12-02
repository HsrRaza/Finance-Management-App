import React from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { Card } from "./Card";
import { Skeleton } from "./Skeleton";
import { cn, formatCurrency } from "../../lib/utils";

export interface StatDisplayProps {
  label: string;
  value: number;
  format?: "currency" | "number";
  delta?: number;
  deltaLabel?: string;
  tone?: "neutral" | "positive" | "negative";
  isLoading?: boolean;
  className?: string;
}

export const StatDisplay: React.FC<StatDisplayProps> = ({
  label,
  value,
  format = "currency",
  delta,
  deltaLabel,
  tone = "neutral",
  isLoading = false,
  className,
}) => {
  if (isLoading) {
    return (
      <Card className={cn("p-5 space-y-3", className)}>
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-3 w-24" />
      </Card>
    );
  }

  const formattedValue =
    format === "currency" ? formatCurrency(value) : value.toLocaleString("en-US");

  const toneClass =
    tone === "positive"
      ? "text-positive"
      : tone === "negative"
        ? "text-negative"
        : "text-foreground";

  const hasDelta = typeof delta === "number" && !Number.isNaN(delta);
  const isPositiveDelta = (delta ?? 0) > 0;
  const isNegativeDelta = (delta ?? 0) < 0;

  return (
    <Card className={cn("p-5 flex flex-col justify-between gap-2", className)}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
        {label}
      </span>

      <div className={cn("text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums leading-none", toneClass)}>
        {formattedValue}
      </div>

      {(hasDelta || deltaLabel) && (
        <div className="flex items-center gap-1.5 text-xs pt-0.5">
          {hasDelta && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-semibold tabular-nums",
                isPositiveDelta
                  ? "text-positive"
                  : isNegativeDelta
                    ? "text-negative"
                    : "text-muted-foreground"
              )}
            >
              {isPositiveDelta ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : isNegativeDelta ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
              {delta! > 0 ? `+${delta}%` : `${delta}%`}
            </span>
          )}
          {deltaLabel && (
            <span className="text-muted-foreground">{deltaLabel}</span>
          )}
        </div>
      )}
    </Card>
  );
};
