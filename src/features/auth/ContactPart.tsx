import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { TextField } from "@/ui/TextField";

export function ContactPart({ userLabel }: { readonly userLabel: MessageKey }) {
  const { t } = useTranslation();

  return <>
    <TextField label={t(userLabel)} name="user" readOnly value="demo-user" />
    <TextField label={t("Email")} name="email" readOnly type="email" value="demo@example.com" />
    <TextField hint={t("For example, {}", "+94771234128")} label={t("Mobile number")} name="mobile" readOnly type="tel" value="+94000000000" />
  </>;
}
