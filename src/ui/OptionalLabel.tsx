import { useTranslation } from "@/i18n/LanguageProvider";

export function OptionalLabel({ text }: { readonly text: string }) {
  const { t } = useTranslation();

  return <>{text} <span className="muted">{t("(optional)")}</span></>;
}
