import { useState } from "react";

import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Card } from "@/domain/bank";
import { updateCard } from "@/domain/cards";
import { formatMoney } from "@/domain/money";
import { ConfirmDialog } from "@/features/actions/ConfirmDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Halves } from "@/ui/Layout";
import { List, ToggleRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";
import { SelectField } from "@/ui/SelectField";
import { useToast } from "@/ui/ToastProvider";

import { UnlessBlocked } from "./BlockedCard";

const LIMITS = [0, 10000, 25000, 50000, 100000] as const;

const PLACES: readonly Place[] = [{ detail: "Websites and apps.", name: "Online payments", setting: "allowsOnline" }, { detail: "Shops and cash machines outside Sri Lanka.", name: "Payments abroad", setting: "allowsOverseas" }, { detail: "Contactless payments in shops.", name: "Tap to pay", setting: "allowsTap" }, { detail: "Taking out cash with this card.", name: "Cash machines", setting: "allowsAtm" }];

interface Place {
  readonly detail: MessageKey;
  readonly name: MessageKey;
  readonly setting: "allowsAtm" | "allowsOnline" | "allowsOverseas" | "allowsTap";
}

export const ControlsPage = () => <FeaturePage name="Card controls"><UnlessBlocked><Controls /></UnlessBlocked></FeaturePage>;

function Controls() {
  const { t } = useTranslation();

  const [isAsking, setIsAsking] = useState(false);

  const { card } = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const change = (changes: Partial<Card>) => {
    changeNow((bank) => updateCard(bank, changes));
    toast(t("Card controls saved"));
  };

  const allowGambling = () => {
    setIsAsking(false);
    change({ blocksGambling: false });
  };

  return <Halves>
    <Panel>
      <h2>{t("Where it works")}</h2>
      <List>{PLACES.map(({ detail, name, setting }) => <ToggleRow key={setting} detail={t(detail)} isOn={card[setting]} onChange={(isOn) => change({ [setting]: isOn })} title={t(name)} />)}</List>
    </Panel>
    <Panel>
      <h2>{t("Extra protection")}</h2>
      <ToggleRow detail={t("Refuses betting sites and casinos. Turning this off takes 48 hours.")} isOn={card.blocksGambling} onChange={(isOn) => isOn ? change({ blocksGambling: true }) : setIsAsking(true)} title={t("Block gambling")} />
      <SelectField label={t("Most for one payment")} onChange={(event) => change({ mostPerPayment: Number(event.target.value) })} options={LIMITS.map((limit) => ({ label: limit ? `LKR ${formatMoney(limit)}` : t("No limit"), value: String(limit) }))} value={String(card.mostPerPayment)} />
    </Panel>
    {isAsking && <ConfirmDialog action="Turn off" onClose={() => setIsAsking(false)} onPass={allowGambling} text="The 48 hours give you time to change your mind. This demo turns it off straight away." title="Turn off the gambling block?" />}
  </Halves>;
}
