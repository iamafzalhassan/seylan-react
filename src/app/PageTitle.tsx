import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";

const SMALL_WORDS: ReadonlySet<string> = new Set(["a", "an", "and", "from", "in", "or", "to"]);

export function PageTitle({ name }: { readonly name: MessageKey }) {
  const { language, t } = useTranslation();

  return <title>{t("{} | Seylan Concept Redesign", language === "en" ? titleCase(name) : name)}</title>;
}

const titleCase = (name: string): string => name.split(" ").map((word, i, words) => i > 0 && i < words.length - 1 && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
