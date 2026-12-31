import type { ReactNode } from "react";

import { Link } from "@tanstack/react-router";

import { LanguageMenu } from "@/app/LanguageMenu";
import { PageTitle } from "@/app/PageTitle";
import { usePreferences } from "@/app/PreferencesProvider";
import type { Mesh as MeshName } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { classNames } from "@/lib/classNames";
import { Icon } from "@/ui/Icon";
import { IconButton } from "@/ui/IconButton";
import { Logo } from "@/ui/Logo";
import { Mesh } from "@/ui/Mesh";

import styles from "./AuthPage.module.css";

const PHONE = "011 2 00 88 88";

interface AuthPageProps {
  readonly isHome?: boolean;
  readonly isWide?: boolean;

  readonly name: MessageKey;

  readonly art: ReactNode;
  readonly links?: ReactNode;
  readonly mesh?: MeshName;

  readonly children: ReactNode;
}

interface CallAdviceProps {
  readonly action: MessageKey;
  readonly text: MessageKey;
  readonly title: MessageKey;
}

export function AuthPage({ isHome = false, isWide = false, name, art, links, mesh = "ember", children }: AuthPageProps) {
  const { t } = useTranslation();
  const { toggleTheme } = usePreferences();

  return <div className={styles.page}>
    <PageTitle name={name} />
    <main className={styles.form}>
      <div className={styles.top}>
        {isHome ? <Logo /> : <Link aria-label={t("Back to sign in")} to="/"><Logo /></Link>}
        <LanguageMenu />
        <IconButton icon="moon" label={t("Switch between light and dark")} onClick={toggleTheme} />
      </div>
      <div className={classNames(styles.body, isWide && styles.wide)}>{children}</div>
      <footer className={styles.foot}>
        <span>{t("Concept redesign, not affiliated with Seylan Bank PLC.")}</span>
        {links}
      </footer>
    </main>
    <aside aria-label={t("Help")} className={styles.side}><Mesh className={styles.art} mesh={mesh}>{art}</Mesh></aside>
  </div>;
}

export function CallAdvice({ action, text, title }: CallAdviceProps) {
  const { t } = useTranslation();

  return <>
    <h2>{t(title)}</h2>
    <p>{t(text)}</p>
    <a className={styles.call} href="tel:+94112008888">
      <Icon name="phone" />
      {t(action, PHONE)}
    </a>
  </>;
}

export const bigCodeClass = styles.code;
