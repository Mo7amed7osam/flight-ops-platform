import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Appearance } from "react-native";
import { loadTheme, saveTheme } from "../services/storage";
import { darkPalette, lightPalette } from "../theme/palette";
import type { ThemeMode, ThemeTokens } from "../theme/types";

interface ThemeState {
  mode: ThemeMode;
  colors: ThemeTokens;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeState | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("light");

  useEffect(() => {
    async function bootstrapTheme() {
      const saved = await loadTheme();
      if (saved === "light" || saved === "dark") {
        setMode(saved);
        return;
      }

      const system = Appearance.getColorScheme();
      setMode(system === "dark" ? "dark" : "light");
    }

    bootstrapTheme().catch(() => setMode("light"));
  }, []);

  const value = useMemo<ThemeState>(
    () => ({
      mode,
      colors: mode === "dark" ? darkPalette : lightPalette,
      toggleTheme: () => {
        const next = mode === "dark" ? "light" : "dark";
        setMode(next);
        saveTheme(next).catch(() => undefined);
      },
    }),
    [mode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
