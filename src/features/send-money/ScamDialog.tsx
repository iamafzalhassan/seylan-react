import { useEffect, useRef, useState } from "react";

import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Check } from "@/ui/Check";
import { Dialog } from "@/ui/Dialog";
import { FormActions } from "@/ui/FormActions";
import { Note } from "@/ui/Note";

import styles from "./SendMoneyPage.module.css";

const THINK_SECONDS = 5;

const SIGNS: readonly MessageKey[] = ["Someone told me to move my money to keep it safe", "Someone is rushing me, or told me to keep this secret", "I only know this person online"];

interface ScamDialogProps {
  readonly amount: string;
  readonly name: string;

  readonly onClose: () => void;
  readonly onPass: () => void;
}

export function ScamDialog({ amount, name, onClose, onPass }: ScamDialogProps) {
  const { t } = useTranslation();

  const signsRef = useRef<HTMLFieldSetElement>(null);

  const [isStopped, setIsStopped] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(THINK_SECONDS);

  const proceed = () => {
    if (signsRef.current?.querySelector(":checked")) return setIsStopped(true);
    onPass();
  };

  useEffect(() => {
    if (!secondsLeft) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  if (isStopped) return <StoppedDialog onClose={onClose} />;

  return <Dialog description={t("This is your first payment to {}. Once LKR {} is sent, it’s hard to get back.", name, amount)} onClose={onClose} title={t("Take a moment")}>
    <fieldset ref={signsRef} className={styles.signs}>
      <legend>{t("Tick anything that’s true")}</legend>
      {SIGNS.map((sign) => <Check key={sign} label={t(sign)} />)}
    </fieldset>
    <FormActions align="end">
      <Button disabled={secondsLeft > 0} onClick={proceed}>{secondsLeft ? t("Continue in {}", secondsLeft) : t("Continue")}</Button>
      <Button look="primary" onClick={onClose}>{t("Don’t send")}</Button>
    </FormActions>
  </Dialog>;
}

function StoppedDialog({ onClose }: Pick<ScamDialogProps, "onClose">) {
  const { t } = useTranslation();

  return <Dialog description={t("We’ve stopped this payment. No bank or police officer will ever ask you to move money to keep it safe.")} onClose={onClose} title={t("This looks like a scam")}>
    <Note isWarning>{t("Talk to someone you trust, or call us on")} <a href="tel:+94112008888">011 2 00 88 88</a>.</Note>
    <FormActions align="end"><Button look="primary" onClick={onClose}>{t("Close")}</Button></FormActions>
  </Dialog>;
}
