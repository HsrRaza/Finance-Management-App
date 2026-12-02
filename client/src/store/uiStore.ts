import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "light" | "dark";
export type ThemePreference = "system" | "light" | "dark";

export function getSystemTheme(): ThemeMode {
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function resolveTheme(preference: ThemePreference): ThemeMode {
  return preference === "system" ? getSystemTheme() : preference;
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

interface UIState {
  sidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  themePreference: ThemePreference;
  theme: ThemeMode;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  toggleMobileSidebar: () => void;
  setThemePreference: (preference: ThemePreference) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  syncSystemTheme: () => void;
}

const initialPreference: ThemePreference = "system";
const initialResolved = resolveTheme(initialPreference);

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      isMobileSidebarOpen: false,
      themePreference: initialPreference,
      theme: initialResolved,

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarCollapsed: (collapsed: boolean) =>
        set({ sidebarCollapsed: collapsed }),

      setMobileSidebarOpen: (open: boolean) =>
        set({ isMobileSidebarOpen: open }),

      toggleMobileSidebar: () =>
        set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen })),

      setThemePreference: (preference: ThemePreference) => {
        const resolved = resolveTheme(preference);
        applyThemeToDocument(resolved);
        set({ themePreference: preference, theme: resolved });
      },

      setTheme: (theme: ThemeMode) => {
        applyThemeToDocument(theme);
        set({ themePreference: theme, theme });
      },

      toggleTheme: () => {
        const nextTheme: ThemeMode = get().theme === "dark" ? "light" : "dark";
        get().setTheme(nextTheme);
      },

      syncSystemTheme: () => {
        const { themePreference } = get();
        const resolved = resolveTheme(themePreference);
        applyThemeToDocument(resolved);
        set({ theme: resolved });
      },
    }),
    {
      name: "finance-tracker-ui",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        themePreference: state.themePreference,
        theme: state.theme,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const resolved = resolveTheme(state.themePreference ?? "system");
          applyThemeToDocument(resolved);
          state.theme = resolved;
        }
      },
    }
  )
);
