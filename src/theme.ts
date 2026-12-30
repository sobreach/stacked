import { useLayoutEffect, useState } from "react";
import { crossfade } from "./motion";

type Theme = "light" | "dark";

// Keeps the name from before the rebrand so returning visitors keep their choice.
const key = "atlas-theme";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem(key) === "light" ? "light" : "dark",
  );
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem(key, next);
    crossfade(() => setTheme(next));
  }
  return { dark: theme === "dark", toggle };
}
