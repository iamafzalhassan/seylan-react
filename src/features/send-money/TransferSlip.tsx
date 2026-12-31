import { findAccount } from "@/domain/bank";
import { recipientOf } from "@/domain/draft";
import { maskNumber, toNumber } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Fact, Facts } from "@/ui/Facts";
import { Money } from "@/ui/Money";
import { Slip } from "@/ui/Slip";

import { useDraftForm } from "./useDraftForm";

export function TransferSlip() {
  const { showDay, t, tName } = useTranslation();

  const { bank, draft } = useDraftForm();

  const isNow = draft.when === "now";

  const amount = toNumber(draft.amount);

  const from = findAccount(bank, draft.from);
  const recipient = recipientOf(bank, draft);

  if (!from) return null;

  const left = isNow ? from.balance - amount : from.balance;

  return <Slip amount={amount} label={t("Transfer summary")} mesh={from.mesh} title={t("You’re sending")}>
    <Facts>
      <Fact detail={maskNumber(from.number)} name={t("From")}>{tName(from.name)}</Fact>
      <Fact detail={recipient ? `${tName(recipient.bank)} ${recipient.number && maskNumber(recipient.number)}` : "\u00a0"} name={t("To")}>{recipient ? tName(recipient.name) || t("New recipient") : <span className="muted">{t("Not chosen yet")}</span>}</Fact>
      <Fact name={t("When")}>{isNow ? t("Now") : draft.date ? showDay(draft.date) : <span className="muted">{t("Pick a date")}</span>}</Fact>
      <Fact name={t(isNow ? "Left after this" : "Balance today")}><Money amount={Math.abs(left)} prefix={left < 0 ? t("Short by LKR {}", "") : undefined} /></Fact>
    </Facts>
  </Slip>;
}
