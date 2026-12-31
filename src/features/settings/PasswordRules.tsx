import { useTranslation } from "@/i18n/LanguageProvider";
import { Icon } from "@/ui/Icon";

import { PASSWORD_RULES } from "./strongPassword";

import styles from "./PasswordRules.module.css";

export function PasswordRules({ password }: { readonly password: string }) {
  const { t } = useTranslation();

  return <ul className={styles.rules}>{PASSWORD_RULES.map(({ passes, text }) => <li key={text} className={passes(password) ? styles.done : undefined}>
    <Icon name={passes(password) ? "check" : "info"} size={17} />
    {t(text)}
    <span className="sr-only">{t(passes(password) ? ", done" : ", still needed")}</span>
  </li>)}</ul>;
}
