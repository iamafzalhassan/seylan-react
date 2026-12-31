import { type SyntheticEvent, useRef, useState } from "react";

import type { Bank } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Message } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Dialog } from "@/ui/Dialog";
import { FormActions } from "@/ui/FormActions";
import { FormRows } from "@/ui/FormRows";
import { TextField } from "@/ui/TextField";

const CODE_LENGTH = 6;

const DESCRIPTIONS: Readonly<Record<CodeBy, Message>> = { email: ["The real service would send a {}-digit code to your email. In this demo, any {} digits work.", CODE_LENGTH, CODE_LENGTH], sms: ["The real service would send a {}-digit code by SMS to your mobile ending {}. In this demo, any {} digits work.", CODE_LENGTH, 123, CODE_LENGTH], token: ["The real service would send a {}-digit code from your soft token. In this demo, any {} digits work.", CODE_LENGTH, CODE_LENGTH] };

type CodeBy = Bank["settings"]["codeBy"];

interface CodeDialogProps {
  readonly isBusy: boolean;

  readonly onClose: () => void;
  readonly onPass: () => void;

  readonly codeBy: CodeBy;
}

export function CodeDialog({ isBusy, onClose, onPass, codeBy }: CodeDialogProps) {
  const { t } = useTranslation();

  const inputRef = useRef<HTMLInputElement>(null);

  const [isWrong, setIsWrong] = useState(false);

  const [code, setCode] = useState("");

  const confirm = (event: SyntheticEvent) => {
    event.preventDefault();
    if (/^\d{6}$/.test(code)) return onPass();
    setIsWrong(true);
    inputRef.current?.focus();
  };

  return <Dialog description={t(...DESCRIPTIONS[codeBy])} isBusy={isBusy} onClose={onClose} title={t("Enter your one-time code")}>
    <FormRows onSubmit={confirm}>
      <TextField ref={inputRef} error={isWrong ? t("Enter the {} digits.", CODE_LENGTH) : ""} inputMode="numeric" isCode label={t("One-time code")} maxLength={CODE_LENGTH} onChange={(event) => setCode(event.target.value)} value={code} />
      <FormActions align="end">
        <Button onClick={onClose}>{t("Cancel")}</Button>
        <Button isBusy={isBusy} look="primary" type="submit">{t("Confirm")}</Button>
      </FormActions>
    </FormRows>
  </Dialog>;
}
