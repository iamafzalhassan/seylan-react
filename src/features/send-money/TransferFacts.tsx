import { findAccount } from "@/domain/bank";
import { isToOtherBank, recipientOf } from "@/domain/draft";
import { toNumber } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Fact, Facts } from "@/ui/Facts";
import { Money } from "@/ui/Money";

import { useDraftForm } from "./useDraftForm";

export function TransferFacts({ reference }: { readonly reference?: string }) {
  const { showDay, t, tName } = useTranslation();

  const { bank, draft } = useDraftForm();

  const isExternal = draft.kind !== "own";

  const from = findAccount(bank, draft.from);
  const recipient = recipientOf(bank, draft);

  if (!from || !recipient) return null;

  return <Facts>
    <Fact name={t("Amount")}><Money amount={toNumber(draft.amount)} /></Fact>
    <Fact detail={from.number} name={t("From")}>{tName(from.name)}</Fact>
    <Fact detail={recipient.number} name={t("To")}>{tName(recipient.name)}</Fact>
    <Fact detail={recipient.branch && tName(recipient.branch)} name={t("Bank")}>{tName(recipient.bank)}</Fact>
    <Fact name={t("When")}>{draft.when === "now" ? t("Now") : showDay(draft.date)}</Fact>
    {isToOtherBank(bank, draft) && <Fact name={t("Sent through")}>{draft.speed}</Fact>}
    {isExternal && <Fact name={t("Purpose")}>{tName(draft.purpose)}</Fact>}
    {isExternal && <Fact name={t("Reference they’ll see")}>{draft.theirRef}</Fact>}
    {draft.yourRef && <Fact name={t("Your reference")}>{draft.yourRef}</Fact>}
    {reference && <Fact name={t("Transfer ID")}>{reference}</Fact>}
  </Facts>;
}
