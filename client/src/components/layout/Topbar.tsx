import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, Sun, Moon, Search } from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { useAuth } from "../../features/auth/hooks/useAuth";

const getPageTitle = (pathname: string): string => {
  if (pathname === "/dashboard") return "Overview";
  if (pathname.includes("/income")) return "Income";
  if (pathname.includes("/expenses")) return "Expenses";
  if (pathname.includes("/transactions")) return "Transactions";
  if (pathname.includes("/settings")) return "Settings";
  return "FinanceTracer";
};

export const Topbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme, toggleMobileSidebar } = useUIStore();
  const [searchQuery, setSearchQuery] = useState("");

  const title = getPageTitle(location.pathname);
  const userName = user?.name || "Account";
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/dashboard/transactions?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/dashboard/transactions");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-15 w-full items-center justify-between border-b border-border bg-background/95 backdrop-blur-sm px-4 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleMobileSidebar}
          className="flex lg:hidden p-1.5 rounded-md text-secondary-foreground hover:bg-surface transition-colors cursor-pointer"
          aria-label="Open mobile menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <span className="text-sm font-semibold text-foreground tracking-tight">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <form onSubmit={handleSearchSubmit} className="relative hidden md:flex items-center w-64">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ledger..."
            aria-label="Search transactions"
            className="w-full h-8.5 rounded-md border border-border bg-card pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/25 focus:border-ring"
          />
        </form>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          className="p-2 rounded-md text-secondary-foreground hover:text-foreground hover:bg-surface transition-colors cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4 text-warning" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-border">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary text-[11px] font-bold">
            {initials}
          </div>
          <span className="hidden sm:block text-xs font-medium text-foreground">
            {userName}
          </span>
        </div>
      </div>
    </header>
  );
};
