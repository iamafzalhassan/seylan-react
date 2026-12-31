import { useTranslation } from "@/i18n/LanguageProvider";
import { ButtonLink } from "@/ui/ButtonLink";

import { AuthPage, bigCodeClass } from "./AuthPage";

export function MissingPage() {
  const { t } = useTranslation();

  const art = <>
    <h2 className={bigCodeClass}>404</h2>
    <p>{t("Check the address for typing mistakes, or start again from sign in.")}</p>
  </>;

  return <AuthPage art={art} name="Page not found">
    <section>
      <h1>{t("Page not found")}</h1>
      <p>{t("This page doesn’t exist, or its address has changed.")}</p>
      <ButtonLink look="primary" to="/">{t("Back to sign in")}</ButtonLink>
    </section>
  </AuthPage>;
}
