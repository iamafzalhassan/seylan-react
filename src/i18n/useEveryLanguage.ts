import { use } from "react";

import { loadDictionary } from "./LanguageProvider";
import { translateText } from "./translate";

export function useEveryLanguage(): (text: string) => string {
  const dictionaries = [use(loadDictionary("si")), use(loadDictionary("ta"))];

  return (text) => [text, ...dictionaries.map((dictionary) => translateText(dictionary, text))].join(" ").toLowerCase();
}

export const loadEveryLanguage = (): Promise<unknown> => Promise.all([loadDictionary("si"), loadDictionary("ta")]);
