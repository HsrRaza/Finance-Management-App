import React, { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Receipt,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Wallet,
} from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { cn } from "../../lib/utils";

const NAV_ITEMS = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "Income", path: "/dashboard/income", icon: TrendingUp },
  { name: "Expenses", path: "/dashboard/expenses", icon: TrendingDown },
  { name: "Transactions", path: "/dashboard/transactions", icon: Receipt },
  { name: "Settings", path: "/dashboard/settings", icon: Settings },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const {
    sidebarCollapsed,
    isMobileSidebarOpen,
    toggleSidebar,
    setMobileSidebarOpen,
  } = useUIStore();

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname, setMobileSidebarOpen]);

  const userName = user?.name || "Account";
  const userEmail = user?.email || "";
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={cn(
          "fixed top-0 left-0 bottom-0 z-50 flex flex-col bg-card border-r border-border transition-all duration-200 ease-in-out",
          sidebarCollapsed ? "lg:w-18" : "lg:w-60",
          isMobileSidebarOpen
            ? "translate-x-0 w-60 shadow-xl"
            : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-15 items-center justify-between px-4 border-b border-border">
          <NavLink
            to="/dashboard"
            className="flex items-center gap-2.5 font-bold text-sm tracking-tight text-foreground"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Wallet className="h-4 w-4" />
            </div>
            {(!sidebarCollapsed || isMobileSidebarOpen) && (
              <span className="truncate font-bold tracking-tight">
                FinanceTracer
              </span>
            )}
          </NavLink>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-surface transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="flex lg:hidden h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-surface cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-2.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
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
                  "flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors relative",
                  isActive
                    ? "bg-surface text-foreground font-semibold"
                    : "text-secondary-foreground hover:bg-surface/60 hover:text-foreground"
                )}
                title={sidebarCollapsed ? item.name : undefined}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                />
                {(!sidebarCollapsed || isMobileSidebarOpen) && (
                  <span className="truncate">{item.name}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-2.5 border-t border-border">
          <div
            className={cn(
              "flex items-center gap-2.5 p-2 rounded-md bg-surface/60 border border-border",
              sidebarCollapsed && !isMobileSidebarOpen && "justify-center p-1.5"
            )}
          >
            <div className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary text-xs font-bold">
              {initials}
            </div>
            {(!sidebarCollapsed || isMobileSidebarOpen) && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {userName}
                </p>
                {userEmail && (
                  <p className="text-[11px] text-muted-foreground truncate">
                    {userEmail}
                  </p>
                )}
              </div>
            )}
            {(!sidebarCollapsed || isMobileSidebarOpen) && (
              <button
                type="button"
                onClick={logout}
                aria-label="Log out"
                title="Log out"
                className="p-1.5 text-muted-foreground hover:text-negative hover:bg-negative-bg rounded-md transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
