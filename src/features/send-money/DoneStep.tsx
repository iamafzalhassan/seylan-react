import { useBank } from "@/api/queries";
import { PATHS } from "@/app/menu";
import type { Transfer } from "@/domain/bank";
import { ReceiptButton } from "@/features/receipt/ReceiptButton";
import { transferReceipt } from "@/features/receipt/receipts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { focusStep } from "@/lib/focusStep";
import { Button } from "@/ui/Button";
import { ButtonLink } from "@/ui/ButtonLink";
import { DoneMark } from "@/ui/DoneMark";
import { FormActions } from "@/ui/FormActions";

import { TransferFacts } from "./TransferFacts";

interface DoneStepProps {
  readonly onRestart: () => void;

  readonly transfer: Transfer;
}

export function DoneStep({ onRestart, transfer }: DoneStepProps) {
  const { showDay, t } = useTranslation();

  const bank = useBank();

  const isSent = transfer.status === "Sent";

  const text = isSent ? t("This was a demo transfer. No real money moved.") : t("It will go out on {}. This was a demo, so no real money will move.", showDay(transfer.date));

  return <div className="stack">
    <DoneMark headingRef={focusStep} text={text} title={t(isSent ? "Money sent" : "Transfer scheduled")} />
    <TransferFacts reference={transfer.ref} />
    <FormActions>
      <Button look="primary" onClick={onRestart}>{t("Send another")}</Button>
      {isSent && <ReceiptButton receipt={transferReceipt(bank, transfer)}>{t("View receipt")}</ReceiptButton>}
      <ButtonLink to={PATHS.home}>{t("Go to home")}</ButtonLink>
    </FormActions>
  </div>;
}
