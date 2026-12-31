import { type KeyboardEvent, type MouseEvent, use, useLayoutEffect, useRef, useState } from "react";

import { Link } from "@tanstack/react-router";

import { loadDictionary, useTranslation } from "@/i18n/LanguageProvider";
import { type Dictionary, translateText } from "@/i18n/translate";
import { Empty } from "@/ui/Empty";

import { findServices } from "./findServices";

import styles from "./ServiceFinder.module.css";

export function ServiceFinder({ onClose }: { readonly onClose: () => void }) {
  const { t } = useTranslation();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");

  const dictionaries: readonly Dictionary[] = [use(loadDictionary("si")), use(loadDictionary("ta"))];

  const found = findServices(query, (text) => [text, ...dictionaries.map((dictionary) => translateText(dictionary, text))].join(" "));

  const closeOutside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose();
  };

  const press = (event: KeyboardEvent) => {
    const links = [...dialogRef.current?.querySelectorAll("a") ?? []];
    const at = links.findIndex((link) => link === document.activeElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (event.key === "Enter" && at < 0) links[0]?.click();
    if (!step) return;
    event.preventDefault();
    (at + step < 0 ? inputRef.current : links[Math.min(at + step, links.length - 1)])?.focus();
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return <dialog ref={dialogRef} aria-label={t("Find a service")} className={styles.finder} onCancel={onClose} onClick={closeOutside} onKeyDown={press}>
    <input ref={inputRef} aria-label={t("Find a service")} onChange={(event) => setQuery(event.target.value)} placeholder={t("Try “cheque book” or “interest”")} type="search" value={query} />
    <ul>
      {found.map(({ group, name, path }) => <li key={`${group ?? ""}${name}`}>
        <Link onClick={onClose} to={path}>
          {t(name)}
          <span>{group && t(group)}</span>
        </Link>
      </li>)}
      {!found.length && <li><Empty title={t("No service matches that")}>{t("Try a shorter word, like “loan” or “bill”.")}</Empty></li>}
    </ul>
  </dialog>;
}
