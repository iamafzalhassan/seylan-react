import { useState } from "react";

import { useBank, useConfirmCheck } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, VirtualCard } from "@/domain/bank";
import { chargeProblem, chargeVirtual, createVirtual, removeVirtual, toggleVirtual } from "@/domain/cards";
import { shareOfTotal } from "@/domain/insights";
import { formatMoney, toNumber } from "@/domain/money";
import { ActionButton } from "@/features/actions/ActionButton";
import { CodeDialog } from "@/features/actions/CodeDialog";
import { DialogButton } from "@/features/actions/DialogButton";
import type { Field, NameOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Dialog } from "@/ui/Dialog";
import { Empty } from "@/ui/Empty";
import { FormActions } from "@/ui/FormActions";
import { Icon } from "@/ui/Icon";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { ProgressCard, ProgressCards } from "@/ui/ProgressCard";

import { UnlessBlocked } from "./BlockedCard";

const CARD_FIELDS: readonly Field<NameOf<CardValues>>[] = [{ kind: "text", label: "Card name", maxLength: 50, name: "name", placeholder: "For example, Free trial" }, { hasBlank: false, kind: "select", label: "How will you use it?", name: "use", options: [{ label: "Again and again", value: "many" }, { label: "Only once", value: "once" }] }, { kind: "money", label: "Most it can spend, in LKR", missing: "Enter an amount above zero.", name: "limit" }];

const CARD_VALUES = { limit: "", name: "", use: "many" };

const PAYMENT_FIELDS: readonly Field<"amount">[] = [{ kind: "money", label: "Amount, in LKR", missing: "Enter an amount above zero.", name: "amount" }];

type CardValues = typeof CARD_VALUES;

interface VirtualProps {
  readonly virtual: VirtualCard;
}

interface VirtualDialogProps extends VirtualProps {
  readonly onClose: () => void;
}

export function VirtualCardsPage() {
  const { t } = useTranslation();

  const { card } = useBank();

  const newCard = <DialogButton look="primary" renderDialog={(close) => <NewCardDialog onClose={close} />}>
    <Icon name="plus" size={18} />
    {t("New virtual card")}
  </DialogButton>;

  return <FeaturePage actions={!card.isBlocked && newCard} name="Virtual cards"><UnlessBlocked><CardList /></UnlessBlocked></FeaturePage>;
}

const NewCardDialog = ({ onClose }: { readonly onClose: () => void }) => <FormDialog action="Create card" change={(bank, { limit, name, use }) => createVirtual(bank, { isSingleUse: use === "once", limit: toNumber(limit), name: name.trim() })} check={checkLimit} getFields={() => CARD_FIELDS} initial={CARD_VALUES} message="Virtual card created" onClose={onClose} title="New virtual card" />;

const checkLimit = ({ card }: Bank, { limit }: CardValues) => ({ limit: toNumber(limit) > card.limit ? ["Choose LKR {} or less.", formatMoney(card.limit)] as const : null });

function CardList() {
  const { t } = useTranslation();

  const { card, virtualCards } = useBank();

  return <Panel>
    <p className="muted">{t("Shop online without giving out your real card number. Payments still go on your {}.", card.name)}</p>
    {virtualCards.length ? <ProgressCards>{virtualCards.map((virtual) => <VirtualTile key={virtual.id} virtual={virtual} />)}</ProgressCards> : <Empty title={t("No virtual cards")}>{t("Create one for online shopping or a free trial.")}</Empty>}
  </Panel>;
}

function VirtualTile({ virtual }: VirtualProps) {
  const { t, tName } = useTranslation();

  const isCardFrozen = useBank().card.isFrozen;

  const { id, isFrozen, isSingleUse, isUsed, limit, name, number, spent } = virtual;

  const percent = shareOfTotal(spent, limit);

  const actions = <>
    {!isUsed && <DetailsButton virtual={virtual} />}
    {!isUsed && <DialogButton renderDialog={(close) => <TryDialog onClose={close} virtual={virtual} />} size="small">{t("Try a payment")}</DialogButton>}
    {!isUsed && <ActionButton change={(bank) => toggleVirtual(bank, id)} message={isFrozen ? "Card unfrozen" : "Card frozen"} size="small">{t(isFrozen ? "Unfreeze" : "Freeze")}</ActionButton>}
    <ActionButton change={(bank) => removeVirtual(bank, id)} message="Virtual card deleted" question={{ action: "Delete", text: "Shops that saved it won’t be able to charge it again.", title: "Delete this virtual card?" }} size="small">{t("Delete")}</ActionButton>
  </>;

  return <ProgressCard actions={actions} detail={`•••• ${number}`} isOff={isUsed || isFrozen || isCardFrozen} mesh={isSingleUse ? "dusk" : "ink"} name={tName(name)} percent={percent} progressText={t("{}% of limit used", percent)} reached={spent} status={t(statusOf(virtual, isCardFrozen))} total={limit} />;
}

function statusOf({ isFrozen, isSingleUse, isUsed }: VirtualCard, isCardFrozen: boolean): MessageKey {
  if (isUsed) return "Used";
  if (isFrozen || isCardFrozen) return "Frozen";
  return isSingleUse ? "Single use" : "Ready";
}

function DetailsButton({ virtual }: VirtualProps) {
  const { t } = useTranslation();

  const [stage, setStage] = useState<"closed" | "code" | "details">("closed");

  const { settings } = useBank();
  const { isPending, mutate } = useConfirmCheck();

  const close = () => setStage("closed");
  const confirm = () => mutate(undefined, { onSettled: () => setStage("details") });

  return <>
    <Button onClick={() => setStage("code")} size="small">{t("Details")}</Button>
    {stage === "code" && <CodeDialog codeBy={settings.codeBy} isBusy={isPending} onClose={close} onPass={confirm} />}
    {stage === "details" && <DetailsDialog onClose={close} virtual={virtual} />}
  </>;
}

function DetailsDialog({ onClose, virtual: { name, number } }: VirtualDialogProps) {
  const { t } = useTranslation();

  return <Dialog onClose={onClose} title={name}>
    <RowFacts rows={[{ name: "Card number", value: `0000 0000 0000 ${number}` }, { name: "Expires", value: "08/29" }, { name: "Security code", value: "000" }]} />
    <Note>{t("These numbers are made up and don’t work in any shop.")}</Note>
    <FormActions align="end"><Button look="primary" onClick={onClose}>{t("Close")}</Button></FormActions>
  </Dialog>;
}

const TryDialog = ({ onClose, virtual: { id, isSingleUse } }: VirtualDialogProps) => <FormDialog action="Pay" change={(bank, { amount }, day) => chargeVirtual(bank, id, toNumber(amount), day)} check={(bank, { amount }) => ({ amount: chargeProblem(bank, id, toNumber(amount)) })} getFields={() => PAYMENT_FIELDS} initial={{ amount: "" }} message={isSingleUse ? "Paid. This card can’t be used again" : "Payment made"} onClose={onClose} text="This pretends an online shop is charging the card." title="Try a payment" />;
