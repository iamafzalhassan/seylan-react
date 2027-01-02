import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Dialog } from "@/ui/Dialog";
import { FormActions } from "@/ui/FormActions";
import { OutsideLink } from "@/ui/OutsideLink";

const INFO: Readonly<Record<InfoName, Info>> = { about: { texts: ["This is a personal redesign of an internet banking site, made to practise design. It isn’t run by Seylan Bank PLC, and it can’t reach any real account."], title: "About this site" }, contact: { texts: ["These contact details are made up for this demo."], title: "Contact the bank" }, details: { texts: ["Banks must review customer information from time to time. If your address, contact numbers or business details have changed, visit your branch with valid documents.", "Your personal data is handled under the Personal Data Protection Act, No. 9 of 2022.", "Already updated them? There’s nothing more to do."], title: "Have your details changed?" }, terms: { texts: ["Everything here is made up, and no real money moves.", "What you type stays in this browser tab and is cleared when you sign out. Please don’t enter real bank details."], title: "Terms of this demo" } };

export type InfoName = "about" | "contact" | "details" | "terms";

interface Info {
  readonly texts: readonly MessageKey[];
  readonly title: MessageKey;
}

interface InfoDialogProps {
  readonly name: InfoName;
  readonly onClose: () => void;
}

export function InfoDialog({ name, onClose }: InfoDialogProps) {
  const { t } = useTranslation();

  const { texts, title } = INFO[name];

  return <Dialog onClose={onClose} title={t(title)}>
    <div className="stack">
      {texts.map((text) => <p key={text}>{t(text)}</p>)}
      {name === "about" && <p>{t("The bank’s own site is")} <OutsideLink to="https://www.seylan.lk">seylan.lk</OutsideLink>.</p>}
      {name === "contact" && <ContactLines />}
    </div>
    <FormActions align="end"><Button onClick={onClose}>{t("Close")}</Button></FormActions>
  </Dialog>;
}

function ContactLines() {
  const { t } = useTranslation();

  return <>
    <p>{t("Call centre:")} <OutsideLink to="tel:+94110000123">011 000 0123</OutsideLink></p>
    <p>{t("Email:")} <OutsideLink to="mailto:help@example.com">help@example.com</OutsideLink></p>
    <p>{t("Demo House, 1 Sample Street, Colombo")}</p>
  </>;
}
