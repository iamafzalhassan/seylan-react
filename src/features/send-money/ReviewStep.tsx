import { lazy, startTransition, Suspense, useState } from "react";

import { useConfirmCheck, useSendTransfer } from "@/api/queries";
import type { Transfer } from "@/domain/bank";
import { recipientOf } from "@/domain/draft";
import { formatMoney, toNumber } from "@/domain/money";
import { compareName, requiredChecks, type SafetyCheck } from "@/domain/safety";
import { CodeDialog } from "@/features/actions/CodeDialog";
import { TrustedDialog } from "@/features/actions/TrustedDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { focusStep } from "@/lib/focusStep";
import { Button } from "@/ui/Button";
import { FormActions } from "@/ui/FormActions";
import { Note } from "@/ui/Note";
import { useToast } from "@/ui/ToastProvider";

import { TransferFacts } from "./TransferFacts";
import { useDraftForm } from "./useDraftForm";

const ScamDialog = lazy(() => import("./ScamDialog").then((module) => ({ default: module.ScamDialog })));

const NAME_NOTES = { close: "The name is close, but not the same. Check it with the person first.", match: "The name matches this account.", none: "The name doesn’t match this account. It could be a mistake or a scam." } as const satisfies Record<string, MessageKey>;

interface ReviewStepProps {
  readonly onEdit: () => void;
  readonly onSent: (transfer: Transfer) => void;
}

export function ReviewStep({ onEdit, onSent }: ReviewStepProps) {
  const { t } = useTranslation();

  const [openCheck, setOpenCheck] = useState<SafetyCheck | null>(null);

  const { bank, draft } = useDraftForm();
  const confirmCheck = useConfirmCheck();
  const sendTransfer = useSendTransfer();
  const toast = useToast();

  const isBusy = confirmCheck.isPending || sendTransfer.isPending;

  const amount = formatMoney(toNumber(draft.amount));

  const checks = requiredChecks(bank, draft);

  const recipient = recipientOf(bank, draft);

  const nameMatch = draft.kind === "new" && bank.safety.checksNames && recipient ? compareName(bank, recipient) : null;

  const close = () => setOpenCheck(null);

  const refuse = () => {
    close();
    toast(t("Your trusted person said no"));
  };

  const start = () => goAfter(null);

  const pass = (check: SafetyCheck) => {
    if (check === "scam" || check === checks.at(-1)) return goAfter(check);
    confirmCheck.mutate(undefined, { onSuccess: () => goAfter(check) });
  };

  const goAfter = (check: SafetyCheck | null) => {
    const next = checks[check ? checks.indexOf(check) + 1 : 0];
    if (next) return startTransition(() => setOpenCheck(next));
    sendTransfer.mutate(draft, { onError: fail, onSuccess: ({ transfer }) => onSent(transfer) });
  };

  const fail = () => {
    close();
    toast(t("The transfer didn’t go through. Check the details and try again."));
    onEdit();
  };

  return <div className="stack" inert={isBusy}>
    <h2 ref={focusStep} tabIndex={-1}>{t("Check the details")}</h2>
    <TransferFacts />
    {nameMatch && <Note isWarning={nameMatch !== "match"}>{t(NAME_NOTES[nameMatch])}</Note>}
    <Note isWarning>{t("A transfer can’t be reversed. If it reaches the wrong account, getting it back depends on that person agreeing to return it.")}</Note>
    <FormActions>
      <Button isBusy={isBusy && !openCheck} look="primary" onClick={start}>{t(draft.when === "now" ? "Send LKR {}" : "Schedule LKR {}", amount)}</Button>
      <Button onClick={onEdit}>{t("Edit details")}</Button>
    </FormActions>
    <Suspense>{openCheck === "scam" && <ScamDialog amount={amount} name={recipient?.name ?? ""} onClose={close} onPass={() => pass("scam")} />}</Suspense>
    {openCheck === "code" && <CodeDialog codeBy={bank.settings.codeBy} isBusy={isBusy} onClose={close} onPass={() => pass("code")} />}
    {openCheck === "trusted" && <TrustedDialog isBusy={isBusy} onPass={() => pass("trusted")} onRefuse={refuse} text={t("Send LKR {} to {}", amount, recipient?.name ?? "")} trustedName={bank.safety.trusted?.name ?? ""} />}
  </div>;
}
