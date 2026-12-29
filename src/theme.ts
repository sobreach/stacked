import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { crossfade } from "./motion";

type Theme = "light" | "dark";

// Keeps the name from before the rebrand so returning visitors keep their choice.
const key = "atlas-theme";

function savedTheme(): Theme | null {
  const value = localStorage.getItem(key);
  return value === "light" || value === "dark" ? value : null;
}

const device = () => window.matchMedia("(prefers-color-scheme: dark)");

function followDevice(onChange: () => void) {
  const query = device();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Follows the device until the visitor picks a theme. */
export function useTheme() {
  const [choice, setChoice] = useState(savedTheme);
  const deviceDark = useSyncExternalStore(followDevice, () => device().matches);
  const theme = choice ?? (deviceDark ? "dark" : "light");
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem(key, next);
    crossfade(() => setChoice(next));
  }
  return { dark: theme === "dark", toggle };
}
