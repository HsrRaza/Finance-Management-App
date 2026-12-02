import React from "react";
import {
  TrendingDown,
  TrendingUp,
  PieChart,
  ShieldCheck,
  FileSpreadsheet,
  Filter,
} from "lucide-react";

interface FeatureItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  tag: string;
}

const FEATURES: FeatureItem[] = [
  {
    icon: <TrendingUp className="h-4.5 w-4.5 text-positive" />,
    title: "Income Stream Tracking",
    description:
      "Record salary, freelance retainers, and recurring inflows with source-level filtering and summaries.",
    tag: "Inflow",
  },
  {
    icon: <TrendingDown className="h-4.5 w-4.5 text-negative" />,
    title: "Expense Categorization",
    description:
      "Monitor spending across categories with instant percentage breakdowns and date-range analysis.",
    tag: "Outflow",
  },
  {
    icon: <PieChart className="h-4.5 w-4.5 text-foreground" />,
    title: "Editorial Cash Flow Charts",
    description:
      "Inspect 7-day, 30-day, 60-day, and 12-month trends built for both light and dark terminals.",
    tag: "Analytics",
  },
  {
    icon: <Filter className="h-4.5 w-4.5 text-foreground" />,
    title: "Unified Transaction Ledger",
    description:
      "Search across every income and expense record with type, date-range, and sort controls.",
    tag: "Ledger",
  },
  {
    icon: <FileSpreadsheet className="h-4.5 w-4.5 text-positive" />,
    title: "Excel Statement Export",
    description:
      "Download clean .xlsx spreadsheets of your income and expense registers whenever you need them.",
    tag: "Reporting",
  },
  {
    icon: <ShieldCheck className="h-4.5 w-4.5 text-primary" />,
    title: "Strict Data Isolation",
    description:
      "Every query and mutation is scoped to your authenticated account with validated request schemas.",
    tag: "Security",
  },
];

const Features: React.FC = () => {
  return (
    <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-t border-border">
      <div className="max-w-2xl mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">
          Capabilities
        </p>
        <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Built for disciplined financial tracking
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((item) => (
          <div
            key={item.title}
            className="flex flex-col justify-between p-5 rounded-lg bg-card border border-border"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-md border border-border bg-surface">
                  {item.icon}
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {item.tag}
                </span>
              </div>
              <h3 className="text-sm font-bold tracking-tight text-foreground mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs text-secondary-foreground leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Features;
