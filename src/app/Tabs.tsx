import { useEffect, useRef } from "react";

import { Link, useLocation } from "@tanstack/react-router";

import { useTranslation } from "@/i18n/LanguageProvider";

import { type MenuLink, tabOf } from "./menu";

import styles from "./Tabs.module.css";

interface TabsProps {
  readonly label: string;

  readonly links: readonly MenuLink[];
}

export function Tabs({ label, links }: TabsProps) {
  const { pathname } = useLocation();
  const { language, t } = useTranslation();

  const barRef = useRef<HTMLElement>(null);

  const current = tabOf(pathname);

  useEffect(() => {
    const centre = () => centreCurrent(barRef.current);
    centre();
    document.fonts.addEventListener("loadingdone", centre);
    return () => document.fonts.removeEventListener("loadingdone", centre);
  }, [language, pathname]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const fade = () => markHidden(bar);
    const observer = new ResizeObserver(fade);
    observer.observe(bar);
    bar.addEventListener("scroll", fade, { passive: true });
    return () => {
      observer.disconnect();
      bar.removeEventListener("scroll", fade);
    };
  }, []);

  return <nav ref={barRef} aria-label={label} className={styles.tabs} data-tabs>{links.map(({ name, path }) => <Link key={path} aria-current={path === current ? "page" : undefined} to={path}>{t(name)}</Link>)}</nav>;
}

function centreCurrent(bar: HTMLElement | null): void {
  const tab = bar?.querySelector<HTMLElement>("[aria-current]");
  if (bar && tab) bar.scrollLeft += tab.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - tab.offsetWidth) / 2;
}

function markHidden(bar: HTMLElement): void {
  bar.toggleAttribute("data-more-left", bar.scrollLeft > 4);
  bar.toggleAttribute("data-more-right", bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4);
}
