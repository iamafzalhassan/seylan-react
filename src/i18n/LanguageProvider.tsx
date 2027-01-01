import { createContext, type ReactNode, startTransition, use, useEffect, useState } from "react";

import { addDays, today } from "@/domain/day";
import { loadNewVersion, needsNewVersion } from "@/lib/newVersion";
import { readStored, writeStored } from "@/lib/storage";

import { formatDay, formatMonth } from "./dates";
import type { Language, Message, Text } from "./message";
import { type Dictionary, translate, translateText } from "./translate";

const DAY = /\d{4}-\d{2}-\d{2}/g;
const LANGUAGE_KEY = "seylan-lang";

const LOADERS = { si: () => import("./si.json"), ta: () => import("./ta.json") } as const;

const cache = new Map<TranslatedLanguage, Promise<Dictionary>>();

const LanguageContext = createContext<LanguageState>({ language: "en", dictionary: null, setLanguage: () => undefined });

type TranslatedLanguage = keyof typeof LOADERS;

interface LanguageState {
  readonly dictionary: Dictionary | null;

  readonly language: Language;

  readonly setLanguage: (language: Language) => void;
}

interface Translation {
  readonly say: (text: Text) => string;
  readonly setLanguage: (language: Language) => void;
  readonly showDay: (day: string) => string;
  readonly showMonth: (month: string) => string;
  readonly t: (...message: Message) => string;
  readonly tName: (text: Message | string) => string;

  readonly language: Language;
}

interface LanguageProviderProps {
  readonly initial?: Language;

  readonly children: ReactNode;
}

export function LanguageProvider({ initial, children }: LanguageProviderProps) {
  const [language, setLanguage] = useState(() => initial ?? readLanguage());

  const dictionary = language === "en" ? null : use(loadDictionary(language));

  const change = (next: Language) => {
    const show = () => startTransition(() => setLanguage(next));
    writeStored(() => localStorage, LANGUAGE_KEY, next);
    if (next === "en") return show();
    loadDictionary(next).then(show, (error: unknown) => needsNewVersion(error) ? loadNewVersion() : writeStored(() => localStorage, LANGUAGE_KEY, language));
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <LanguageContext value={{ dictionary, language, setLanguage: change }}>{children}</LanguageContext>;
}

export function useTranslation(): Translation {
  const { dictionary, language, setLanguage } = use(LanguageContext);

  const t = (...message: Message) => translate(dictionary, message);

  const showDay = (day: string) => {
    if (day === today()) return t("Today");
    return day === addDays(today(), -1) ? t("Yesterday") : formatDay(day, language);
  };

  const tName = (text: Message | string) => typeof text === "string" ? translateText(dictionary, text.replace(DAY, (day) => formatDay(day, language))) : translate(dictionary, text);

  return { language, say: (text) => typeof text === "string" ? t(text) : t(...text), setLanguage, showDay, showMonth: (month) => formatMonth(`${month.slice(0, 7)}-01`, language), t, tName };
}

function readLanguage(): Language {
  const stored = readStored(() => localStorage, LANGUAGE_KEY);
  return stored === "si" || stored === "ta" ? stored : "en";
}

export function loadDictionary(language: TranslatedLanguage): Promise<Dictionary> {
  const cached = cache.get(language);
  if (cached) return cached;
  const loading = LOADERS[language]().then((module) => module.default);
  cache.set(language, loading);
  loading.catch(() => cache.delete(language));
  return loading;
}
