import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, TrendingUp, TrendingDown, Receipt, Settings } from "lucide-react";
import { cn } from "../../lib/utils";

const MOBILE_ITEMS = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "Income", path: "/dashboard/income", icon: TrendingUp },
  { name: "Expenses", path: "/dashboard/expenses", icon: TrendingDown },
  { name: "Ledger", path: "/dashboard/transactions", icon: Receipt },
  { name: "Settings", path: "/dashboard/settings", icon: Settings },
];

export const MobileNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 flex h-15 items-center justify-around border-t border-border bg-card/95 backdrop-blur-sm lg:hidden px-1"
    >
      {MOBILE_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.path === "/dashboard"
            ? location.pathname === "/dashboard"
            : location.pathname.startsWith(item.path);

        return (
          <NavLink
            key={item.name}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-1 px-2.5 rounded-md transition-colors",
              isActive
                ? "text-primary font-semibold"
                : "text-secondary-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            <span className="text-[10px]">{item.name}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
