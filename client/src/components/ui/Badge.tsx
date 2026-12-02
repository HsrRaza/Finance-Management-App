import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "income" | "expense" | "outline" | "secondary" | "warning";
}

export const Badge = ({
  className,
  variant = "default",
  ...props
}: BadgeProps) => {
  const variants = {
    default: "bg-surface text-foreground border-border",
    income: "bg-positive-bg text-positive border-positive/25",
    expense: "bg-negative-bg text-negative border-negative/25",
    warning: "bg-warning-bg text-warning border-warning/25",
    outline: "border-border text-secondary-foreground bg-transparent",
    secondary: "bg-surface text-secondary-foreground border-transparent",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
};
