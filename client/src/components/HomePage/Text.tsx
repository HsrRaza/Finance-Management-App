import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, FileSpreadsheet, BarChart3 } from "lucide-react";

const PREVIEW_ROWS = [
  { label: "Primary Payroll", category: "Salary", date: "Nov 30", amount: "+$6,400.00", positive: true },
  { label: "Cloud Infrastructure", category: "Software", date: "Nov 28", amount: "-$142.50", positive: false },
  { label: "Advisory Retainer", category: "Consulting", date: "Nov 25", amount: "+$1,850.00", positive: true },
  { label: "Office Lease", category: "Housing", date: "Nov 22", amount: "-$1,650.00", positive: false },
];

const Text: React.FC = () => {
  return (
    <section className="pt-12 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-surface border border-border text-secondary-foreground text-[11px] font-semibold uppercase tracking-[0.12em]">
            Personal Finance Ledger
          </div>

          <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.08] text-foreground">
            Clarity for every{" "}
            <span className="italic text-primary">inflow and expense.</span>
          </h1>

          <p className="text-base sm:text-lg text-secondary-foreground max-w-xl leading-relaxed">
            A disciplined financial workspace for tracking cash flow, categorizing expenses, and auditing your personal ledger without visual noise.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm px-5 py-2.5 rounded-md transition-colors"
            >
              <span>Create Free Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 bg-card text-foreground border border-border hover:bg-surface font-semibold text-sm px-5 py-2.5 rounded-md transition-colors"
            >
              <span>Sign In</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border text-xs text-secondary-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>Isolated Accounts</span>
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary shrink-0" />
              <span>Real-time Cash Flow</span>
            </div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-primary shrink-0" />
              <span>Excel Statements</span>
            </div>
          </div>
        </div>

        {/* Product Preview */}
        <div className="lg:col-span-6">
          <div className="rounded-lg border border-border bg-card overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface/60">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-border" />
                <span className="h-2.5 w-2.5 rounded-full bg-border" />
                <span className="h-2.5 w-2.5 rounded-full bg-border" />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                Statement Preview
              </span>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-md border border-border bg-background">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Net Balance
                  </p>
                  <p className="text-base sm:text-lg font-bold text-foreground tabular-nums mt-1">
                    $24,890.00
                  </p>
                </div>
                <div className="p-3 rounded-md border border-border bg-background">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Monthly Inflow
                  </p>
                  <p className="text-base sm:text-lg font-bold text-positive tabular-nums mt-1">
                    +$8,250.00
                  </p>
                </div>
                <div className="p-3 rounded-md border border-border bg-background">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Monthly Outflow
                  </p>
                  <p className="text-base sm:text-lg font-bold text-negative tabular-nums mt-1">
                    -$1,792.50
                  </p>
                </div>
              </div>

              <div className="rounded-md border border-border divide-y divide-border">
                {PREVIEW_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{row.label}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {row.category} · {row.date}
                      </p>
                    </div>
                    <span
                      className={`font-semibold tabular-nums ${
                        row.positive ? "text-positive" : "text-negative"
                      }`}
                    >
                      {row.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Text;
