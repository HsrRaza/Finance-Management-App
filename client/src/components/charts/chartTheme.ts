import { useUIStore } from "../../store/uiStore";

export function useChartTheme() {
  const theme = useUIStore((s) => s.theme);
  const isDark = theme === "dark";

  return {
    isDark,
    gridStroke: isDark ? "#262D37" : "#E5E3DC",
    tickFill: isDark ? "#6B7280" : "#6B7280",
    incomeColor: isDark ? "#34D399" : "#15803D",
    expenseColor: isDark ? "#F87171" : "#B91C1C",
    cardBg: isDark ? "#181D24" : "#FFFFFF",
    palette: isDark
      ? ["#34D399", "#F87171", "#60A5FA", "#FBBF24", "#A78BFA", "#2DD4BF", "#FB923C", "#9CA3AF"]
      : ["#15803D", "#B91C1C", "#1D4ED8", "#B45309", "#6D28D9", "#0F766E", "#C2410C", "#4B5563"],
  };
}
