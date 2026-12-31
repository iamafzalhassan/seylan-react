import { createContext, type ReactNode, use, useEffect, useState } from "react";

import { readStored, writeStored } from "@/lib/storage";

const PRIVACY_KEY = "seylan-privacy";
const SIMPLE_KEY = "seylan-simple";
const THEME_KEY = "seylan-theme";

const PreferencesContext = createContext<Preferences>({ isPrivate: false, isSimple: false, toggleSimple: () => undefined, toggleTheme: () => undefined, togglePrivacy: () => undefined });

type Theme = "dark" | "light";

interface Preferences {
  readonly isPrivate: boolean;
  readonly isSimple: boolean;

  readonly togglePrivacy: () => void;
  readonly toggleSimple: () => void;
  readonly toggleTheme: () => void;
}

export function PreferencesProvider({ children }: { readonly children: ReactNode }) {
  const [isPrivate, setIsPrivate] = useState(() => readStored(() => localStorage, PRIVACY_KEY) === "1");
  const [isSimple, setIsSimple] = useState(() => readStored(() => localStorage, SIMPLE_KEY) === "1");

  const [theme, setTheme] = useState<Theme>(() => readStored(() => localStorage, THEME_KEY) === "dark" ? "dark" : "light");

  const togglePrivacy = () => {
    writeStored(() => localStorage, PRIVACY_KEY, isPrivate ? "" : "1");
    setIsPrivate(!isPrivate);
  };

  const toggleSimple = () => {
    writeStored(() => localStorage, SIMPLE_KEY, isSimple ? "" : "1");
    setIsSimple(!isSimple);
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    writeStored(() => localStorage, THEME_KEY, next);
    setTheme(next);
  };

  useEffect(() => {
    document.documentElement.classList.toggle("hide-money", isPrivate);
  }, [isPrivate]);

  useEffect(() => {
    document.documentElement.classList.toggle("simple", isSimple);
  }, [isSimple]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <PreferencesContext value={{ isPrivate, isSimple, togglePrivacy, toggleSimple, toggleTheme }}>{children}</PreferencesContext>;
}

export const usePreferences = (): Preferences => use(PreferencesContext);
