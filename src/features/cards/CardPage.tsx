import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { updateCard, usedOnCard } from "@/domain/cards";
import { shareOfTotal } from "@/domain/insights";
import { FROZEN } from "@/domain/limits";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { ButtonLink } from "@/ui/ButtonLink";
import { Halves, StackUp } from "@/ui/Layout";
import { ToggleRow } from "@/ui/ListRow";
import { Meter } from "@/ui/Meter";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel, PanelHead } from "@/ui/Panel";
import { TextLink } from "@/ui/TextLink";
import { useToast } from "@/ui/ToastProvider";

import { CardPayments } from "./CardPayments";
import { CardPlastic } from "./CardPlastic";

const PAYMENTS_SHOWN = 4;

export function CardPage() {
  const { t } = useTranslation();

  const { card, cardPayments } = useBank();

  const { due, minimum, owed } = card;

  return <FeaturePage actions={<ButtonLink look="primary" to="/cards/pay">{t("Pay card bill")}</ButtonLink>} name="Your card">
    <StackUp>
      <Halves>
        <SpendPanel />
        <StackUp>
          <Panel>
            <h2>{t("Latest bill")}</h2>
            <RowFacts rows={[{ name: "Amount due", value: owed }, { name: "Minimum payment", value: minimum }, { name: "Pay by", value: owed ? { day: due } : "Nothing due" }]} />
          </Panel>
          <ControlsPanel />
        </StackUp>
      </Halves>
      <Panel>
        <PanelHead title={t("Latest transactions")}><TextLink isSmall to="/cards/transactions">{t("See all")}</TextLink></PanelHead>
        <CardPayments payments={cardPayments.slice(0, PAYMENTS_SHOWN)} />
      </Panel>
    </StackUp>
  </FeaturePage>;
}

function SpendPanel() {
  const { t } = useTranslation();

  const { card } = useBank();

  const used = usedOnCard(card);

  const percent = shareOfTotal(used, card.limit);

  return <Panel>
    <CardPlastic />
    <div>
      <BigAmount amount={card.available} name={t("Available to spend")} />
      <Meter label={t("{}% of limit used", percent)} percent={percent} />
      <p className="small muted"><Money amount={used} /> {t("used of")} <Money amount={card.limit} /></p>
    </div>
  </Panel>;
}

function ControlsPanel() {
  const { say, t } = useTranslation();

  const { card, safety } = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const freeze = (isFrozen: boolean) => {
    if (safety.isFrozen) return toast(say(FROZEN));
    changeNow((bank) => updateCard(bank, { isFrozen }));
    toast(t(isFrozen ? "Card frozen" : "Card unfrozen"));
  };

  return <Panel>
    <h2>{t("Card controls")}</h2>
    {card.isBlocked ? <Note isWarning>{t("This card is blocked for good. Your replacement will arrive with new controls.")}</Note> : <>
      <ToggleRow detail={t("Stops all new payments until you unfreeze it.")} isOn={card.isFrozen} onChange={freeze} title={t("Freeze card")} />
      <ButtonLink size="wide" to="/cards/controls">{t("All card controls")}</ButtonLink>
    </>}
  </Panel>;
}
