import { startTransition, Suspense, useEffect, useState } from "react";

import { Link } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Icon } from "@/ui/Icon";
import { IconButton, iconButtonClass } from "@/ui/IconButton";
import { Logo } from "@/ui/Logo";

import { LanguageMenu } from "./LanguageMenu";
import { PATHS } from "./menu";
import { usePreferences } from "./PreferencesProvider";
import { ProfileMenu } from "./ProfileMenu";
import { ServiceFinder } from "./ServiceFinder";

import styles from "./TopBar.module.css";

export function TopBar() {
  const { isPrivate, togglePrivacy, toggleTheme } = usePreferences();
  const { t } = useTranslation();

  const [isFinding, setIsFinding] = useState(false);

  const { mail } = useBank();

  const unreadCount = mail.filter(({ isUnread }) => isUnread).length;

  const openFinder = () => startTransition(() => setIsFinding(true));

  useEffect(() => {
    const openByKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      startTransition(() => setIsFinding(true));
    };
    document.addEventListener("keydown", openByKey);
    return () => document.removeEventListener("keydown", openByKey);
  }, []);

  return <header className={styles.top}>
    <Link className={styles.logo} to={PATHS.home}><Logo /></Link>
    <button aria-keyshortcuts="Control+K" className={styles.search} onClick={openFinder} type="button">
      <Icon name="search" />
      <span>{t("Find a service")}</span>
      <kbd>Ctrl K</kbd>
    </button>
    <IconButton aria-pressed={isPrivate} icon={isPrivate ? "eyeOff" : "eye"} label={t("Hide balances")} onClick={togglePrivacy} />
    <LanguageMenu />
    <IconButton icon="moon" label={t("Switch between light and dark")} onClick={toggleTheme} />
    <Link aria-label={unreadCount ? `${t("Messages")}, ${unreadCount} ${t("unread")}` : t("Messages")} className={iconButtonClass} title={t("Messages")} to={PATHS.messages}>
      <Icon name="mail" />
      {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
    </Link>
    <ProfileMenu />
    <Suspense>{isFinding && <ServiceFinder onClose={() => setIsFinding(false)} />}</Suspense>
  </header>;
}
