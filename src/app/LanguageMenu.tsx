import { type ToggleEvent, useId, useRef } from "react";

import { useTranslation } from "@/i18n/LanguageProvider";
import type { Language } from "@/i18n/message";
import { IconButton } from "@/ui/IconButton";

import styles from "./LanguageMenu.module.css";

const EDGE = 12;
const GAP = 8;
const MENU_WIDTH = 180;
const OFFSET = 60;

const LANGUAGES: readonly (readonly [Language, string])[] = [["en", "English"], ["si", "සිංහල"], ["ta", "தமிழ்"]];

export function LanguageMenu() {
  const { t } = useTranslation();
  const id = useId();

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = ({ currentTarget, newState }: ToggleEvent<HTMLDivElement>) => {
    const box = buttonRef.current?.getBoundingClientRect();
    if (newState !== "open" || !box) return;
    currentTarget.style.left = `${Math.max(EDGE, Math.min(box.left - OFFSET, document.documentElement.clientWidth - MENU_WIDTH - EDGE))}px`;
    currentTarget.style.top = `${box.bottom + GAP}px`;
  };

  return <>
    <IconButton ref={buttonRef} className={styles.open} icon="globe" label={t("Language")} popoverTarget={id} />
    <div ref={menuRef} className={styles.menu} id={id} onBeforeToggle={place} popover="auto"><LanguageChoices onChoose={() => menuRef.current?.hidePopover()} /></div>
  </>;
}

export function LanguageChoices({ onChoose }: { readonly onChoose?: () => void }) {
  const { language, setLanguage } = useTranslation();

  const choose = (next: Language) => {
    setLanguage(next);
    onChoose?.();
  };

  return LANGUAGES.map(([id, name]) => <button key={id} aria-pressed={id === language} className={styles.choice} lang={id} onClick={() => choose(id)} type="button">{name}</button>);
}

export const languageRowClass = styles.row;
