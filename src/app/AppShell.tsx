import { useEffect, useRef, useState } from "react";

import { Link, Outlet } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Icon } from "@/ui/Icon";

import { Dock } from "./Dock";
import { PATHS } from "./menu";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

import styles from "./AppShell.module.css";

export function AppShell() {
  const { t } = useTranslation();

  const brandRef = useRef<HTMLAnchorElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { safety } = useBank();

  const closeMenu = () => {
    if (isMenuOpen) menuRef.current?.focus();
    setIsMenuOpen(false);
  };

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      menuRef.current?.focus();
    };
    brandRef.current?.focus();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  return <div className={styles.shell}>
    <a className={styles.skip} href="#main">{t("Skip to content")}</a>
    <Sidebar brandRef={brandRef} isOpen={isMenuOpen} onClose={closeMenu} />
    <div>
      <TopBar />
      {safety.isFrozen && <p className={styles.frozen} role="status">
        <Icon name="lock" size={18} />
        <span>{t("Everything is frozen")}</span>
        <Link to={PATHS.freeze}>{t("Unfreeze")}</Link>
      </p>}
      <main className={styles.page} id="main" tabIndex={-1}><Outlet /></main>
      <footer className={styles.concept}>{t("Concept redesign, not affiliated with Seylan Bank PLC. All people, accounts and amounts are made up.")}</footer>
    </div>
    <Dock menuRef={menuRef} onOpenMenu={() => setIsMenuOpen(true)} />
  </div>;
}
