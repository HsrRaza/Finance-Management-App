import React from "react";
import { formatCurrency, formatDate } from "../../lib/utils";

interface TooltipPayloadItem {
  name: string;
  value: number;
  color?: string;
  fill?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

export const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-md bg-card border border-border p-3 shadow-lg text-xs space-y-1.5 text-foreground">
      {label && (
        <p className="font-semibold text-foreground border-b border-border pb-1 tabular-nums">
          {formatDate(label)}
        </p>
      )}
      {payload.map((entry: TooltipPayloadItem, index: number) => (
        <div key={`item-${index}`} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-xs shrink-0"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            <span className="capitalize text-secondary-foreground">
              {entry.name}
            </span>
          </div>
          <span className="font-semibold text-foreground tabular-nums">
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};
