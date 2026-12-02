import React from "react";
import { Sun, Moon, Monitor, LogOut, Shield } from "lucide-react";
import { useAuth } from "../features/auth/hooks/useAuth";
import { useUIStore, type ThemePreference } from "../store/uiStore";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { cn } from "../lib/utils";

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
  { value: "system", label: "System", icon: <Monitor className="h-3.5 w-3.5" /> },
  { value: "light", label: "Light", icon: <Sun className="h-3.5 w-3.5" /> },
  { value: "dark", label: "Dark", icon: <Moon className="h-3.5 w-3.5" /> },
];

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { themePreference, theme, setThemePreference } = useUIStore();

  const userName = user?.name || "Account";
  const userEmail = user?.email || "";
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Administration"
        title="Account Settings"
        description="Manage your profile details, appearance preferences, and active session."
      />

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Authenticated account details.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/15 text-primary text-sm font-bold border border-primary/20">
              {initials}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">{userName}</h3>
              <p className="text-xs text-secondary-foreground">{userEmail}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose your preferred interface theme (currently resolved to {theme} mode).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="inline-flex rounded-md bg-surface p-1 border border-border gap-1"
            role="radiogroup"
            aria-label="Theme preference"
          >
            {THEME_OPTIONS.map((opt) => {
              const active = themePreference === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setThemePreference(opt.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer",
                    active
                      ? "bg-card text-foreground shadow-2xs"
                      : "text-secondary-foreground hover:text-foreground"
                  )}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session Security</CardTitle>
          <CardDescription>End your current authenticated session on this device.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-negative-bg text-negative border border-negative/25">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Sign Out</p>
              <p className="text-xs text-secondary-foreground">
                Clears your local session and authentication cookie.
              </p>
            </div>
          </div>

          <Button variant="danger" size="sm" onClick={logout}>
            <LogOut className="h-3.5 w-3.5" />
            Log Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;
