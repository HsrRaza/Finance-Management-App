import React from "react";
import { Outlet, Link } from "react-router-dom";
import Navbar from "../components/HomePage/Navbar";
import { Wallet } from "lucide-react";

const PublicLayout: React.FC = () => (
  <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-150">
    <Navbar />

    <main className="grow">
      <Outlet />
    </main>

    <footer className="border-t border-border bg-card py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-secondary-foreground">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Wallet className="h-3.5 w-3.5" />
          </div>
          <span className="font-semibold text-foreground text-sm tracking-tight">
            FinanceTracer
          </span>
        </div>

        <div className="flex items-center gap-6 font-medium">
          <Link to="/dashboard" className="hover:text-foreground transition-colors">
            Dashboard
          </Link>
          <Link to="/login" className="hover:text-foreground transition-colors">
            Sign In
          </Link>
          <Link to="/register" className="hover:text-foreground transition-colors">
            Create Account
          </Link>
        </div>

        <div className="text-muted-foreground">
          &copy; {new Date().getFullYear()} FinanceTracer. Personal Finance Ledger.
        </div>
      </div>
    </footer>
  </div>
);

export default PublicLayout;
