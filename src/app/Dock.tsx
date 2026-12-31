import type { Ref } from "react";

import { Link, useLocation } from "@tanstack/react-router";

import { useTranslation } from "@/i18n/LanguageProvider";
import { Icon } from "@/ui/Icon";

import { DOCK } from "./menu";

import styles from "./Dock.module.css";

interface DockProps {
  readonly onOpenMenu: () => void;

  readonly menuRef: Ref<HTMLButtonElement>;
}

export function Dock({ onOpenMenu, menuRef }: DockProps) {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  const area = pathname.split("/")[1];

  return <nav aria-label={t("Quick menu")} className={styles.dock}>
    {DOCK.map(({ icon, name, path }) => <Link key={path} aria-current={path.split("/")[1] === area ? "page" : undefined} to={path}>
      <Icon name={icon} />
      {t(name)}
    </Link>)}
    <button ref={menuRef} onClick={onOpenMenu} type="button">
      <Icon name="menu" />
      {t("Menu")}
    </button>
  </nav>;
}
