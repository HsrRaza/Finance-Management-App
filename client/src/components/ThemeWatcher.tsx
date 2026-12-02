import { useEffect } from "react";
import { useUIStore } from "../store/uiStore";

export function ThemeWatcher() {
  const syncSystemTheme = useUIStore((s) => s.syncSystemTheme);
  const themePreference = useUIStore((s) => s.themePreference);

  useEffect(() => {
    syncSystemTheme();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (useUIStore.getState().themePreference === "system") {
        syncSystemTheme();
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [syncSystemTheme, themePreference]);

  return null;
}
