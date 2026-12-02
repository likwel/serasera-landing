import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

export type ThemeAccent = "blue" | "teal";

export const THEME_ACCENTS: { value: ThemeAccent; label: string; swatch: string }[] = [
  { value: "blue", label: "Bleu", swatch: "#0A66C2" },
  { value: "teal", label: "Sarcelle", swatch: "#008080" },
];

const ACCENT_STORAGE_KEY = "theme-accent";

function readStoredAccent(): ThemeAccent {
  try {
    const stored = localStorage.getItem(ACCENT_STORAGE_KEY);
    // « red » (ancien défaut, mémorisé chez chaque visiteur) bascule sur le bleu.
    // « orange » (ancien 2e choix, remplacé par la sarcelle) conserve la 2e place.
    if (stored === "teal" || stored === "orange") return "teal";
  } catch {
    // localStorage indisponible (mode privé, etc.) : on garde le défaut.
  }
  return "blue";
}

interface ThemeContextType {
  theme: Theme;
  toggleTheme?: () => void;
  switchable: boolean;
  accent: ThemeAccent;
  setAccent: (accent: ThemeAccent) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  switchable?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
  switchable = false,
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (switchable) {
      const stored = localStorage.getItem("theme");
      return (stored as Theme) || defaultTheme;
    }
    return defaultTheme;
  });
  const [accent, setAccentState] = useState<ThemeAccent>(readStoredAccent);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    if (switchable) {
      localStorage.setItem("theme", theme);
    }
  }, [theme, switchable]);

  useEffect(() => {
    const root = document.documentElement;
    if (accent === "blue") root.removeAttribute("data-accent");
    else root.setAttribute("data-accent", accent);
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    } catch {
      // ignore
    }
  }, [accent]);

  const toggleTheme = switchable
    ? () => {
        setTheme(prev => (prev === "light" ? "dark" : "light"));
      }
    : undefined;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, switchable, accent, setAccent: setAccentState }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
