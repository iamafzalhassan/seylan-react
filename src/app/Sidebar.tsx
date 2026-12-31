import { type Ref, useEffect, useId, useRef, useState } from "react";

import { Link, useLocation } from "@tanstack/react-router";

import { useTranslation } from "@/i18n/LanguageProvider";
import { classNames } from "@/lib/classNames";
import { Icon } from "@/ui/Icon";
import { Logo } from "@/ui/Logo";

import { MENU, type MenuGroup, PATHS, SIMPLE_MENU, tabOf } from "./menu";
import { usePreferences } from "./PreferencesProvider";

import styles from "./Sidebar.module.css";

const CURRENT_GAP = 16;

interface SidebarProps {
  readonly isOpen: boolean;

  readonly onClose: () => void;

  readonly brandRef: Ref<HTMLAnchorElement>;
}

export function Sidebar({ isOpen, onClose, brandRef }: SidebarProps) {
  const { isSimple } = usePreferences();
  const { pathname } = useLocation();
  const { t } = useTranslation();

  const navRef = useRef<HTMLElement>(null);

  useEffect(() => showCurrent(navRef.current), [pathname]);

  return <>
    <aside aria-label={t("Main menu")} className={classNames(styles.side, isOpen && styles.open)}>
      <Link ref={brandRef} className={styles.brand} to={PATHS.home}><Logo /></Link>
      <nav ref={navRef} className={styles.nav}>{isSimple ? SIMPLE_MENU.map(({ icon, name, path }) => <Link key={path} className={styles.item} onClick={onClose} to={path}>
        <Icon name={icon} />
        {t(name)}
      </Link>) : MENU.map((group) => <Group key={group.path} group={group} onNavigate={onClose} />)}</nav>
      <div className={classNames(styles.foot, "small")}>
        <span className="muted">{t("Need help? Call")}</span>
        <br />
        <a href="tel:+94112008888">011 2 00 88 88</a>
      </div>
    </aside>
    <button aria-label={t("Close menu")} className={styles.scrim} onClick={onClose} type="button" />
  </>;
}

function Group({ group, onNavigate }: { readonly group: MenuGroup; readonly onNavigate: () => void }) {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const id = useId();

  const [choice, setChoice] = useState<boolean | null>(null);

  const isActive = pathname.startsWith(group.path);
  const isExpanded = choice ?? isActive;

  if (!group.items.length) return <Link className={styles.item} onClick={onNavigate} to={group.path}>
    <Icon name={group.icon} />
    {t(group.name)}
  </Link>;

  return <div>
    <button aria-controls={id} aria-expanded={isExpanded} className={classNames(styles.item, isActive && styles.active)} onClick={() => setChoice(!isExpanded)} type="button">
      <Icon name={group.icon} />
      {t(group.name)}
      <span className={styles.chev}><Icon name="chevron" size={18} /></span>
    </button>
    <div className={styles.sub} hidden={!isExpanded} id={id}>{group.items.map(({ name, path }) => <Link key={path} aria-current={path === tabOf(pathname) ? "page" : undefined} onClick={onNavigate} to={path}>{t(name)}</Link>)}</div>
  </div>;
}

function showCurrent(nav: HTMLElement | null): void {
  const link = nav?.querySelector("[aria-current]");
  if (nav && link) nav.scrollTop += Math.max(0, link.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom + CURRENT_GAP);
}
