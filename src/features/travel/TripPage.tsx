import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Trip } from "@/domain/bank";
import { addTripSpending, daysOf, endTrip, rateOf, startTrip } from "@/domain/currency";
import { today } from "@/domain/day";
import { shareOfTotal } from "@/domain/insights";
import { toNumber, totalOf } from "@/domain/money";
import { ActionButton } from "@/features/actions/ActionButton";
import { DialogButton } from "@/features/actions/DialogButton";
import { Flow } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf, type Problems } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Fact, Facts } from "@/ui/Facts";
import { FormActions } from "@/ui/FormActions";
import { Split, StackUp } from "@/ui/Layout";
import { MeshCard } from "@/ui/MeshCard";
import { Meter } from "@/ui/Meter";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";

import { PLACES } from "./places";

const BUDGET: TripField = { kind: "amount", label: "Trip budget", name: "budget", quick: [50000, 100000, 250000] };

const CARD: TripField = { kind: "check", label: "Let my card work abroad while I’m away", name: "usesCard" };

const INITIAL = { usesCard: true, budget: "", end: "", place: "", start: "" };

const PLACE: TripField = { isWide: true, kind: "select", label: "Where to?", name: "place", options: optionsOf(PLACES.map(({ name }) => name)) };

const PRICES = [10, 50, 100, 500] as const;

const SPENDING: FieldList<"amount" | "name"> = [{ kind: "text", label: "What was it for?", maxLength: 50, missing: "Say what it was for.", name: "name", placeholder: "For example, Lunch" }, { kind: "money", label: "Amount, in LKR", missing: "Enter an amount above zero.", name: "amount" }];

type TripField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

interface TripProps {
  readonly trip: Trip;
}

interface TripViewProps extends TripProps {
  readonly onEnd: () => void;
}

export function TripPage() {
  const { trip } = useBank();

  const [isOpen, setIsOpen] = useState(trip !== null);

  return <FeaturePage name="Travel mode">{trip && isOpen ? <TripView onEnd={() => setIsOpen(false)} trip={trip} /> : <Flow again="See my trip" change={(bank, values) => startTrip(bank, { ...values, budget: toNumber(values.budget) })} check={checkDates} getAction={() => "Start travel mode"} getFields={getFields} getResult={() => ({ text: "Have a good trip. Your card is ready.", title: "Travel mode is on" })} hasReview={false} initial={INITIAL} intro="Tell us where you’re going. We’ll get your card ready and help you keep to a budget." onRestart={() => setIsOpen(true)} />}</FeaturePage>;
}

const checkDates = (_: Bank, { end, start }: Values): Problems<NameOf<Values>> => ({ end: end && end < start ? ["Choose a date after you leave."] : null });

function getFields(): FieldList<NameOf<Values>> {
  const start: TripField = { kind: "date", label: "Leaving on", min: today(), name: "start" };
  const end: TripField = { kind: "date", label: "Back on", min: today(), name: "end" };
  return [PLACE, start, end, BUDGET, CARD];
}

const TripView = ({ onEnd, trip }: TripViewProps) => <Split>
  <StackUp>
    <BudgetPanel onEnd={onEnd} trip={trip} />
    <SpendingPanel trip={trip} />
  </StackUp>
  <StackUp>
    <TripCard trip={trip} />
    <PlacePanels trip={trip} />
  </StackUp>
</Split>;

function BudgetPanel({ onEnd, trip: { budget, spent } }: TripViewProps) {
  const { t } = useTranslation();

  const used = totalOf(spent);
  const percent = shareOfTotal(used, budget);

  return <Panel>
    <BigAmount amount={Math.max(0, budget - used)} name={t("Left to spend")} />
    <Meter label={t("{}% of budget used", percent)} percent={percent} />
    <p className="small muted"><Money amount={used} /> {t("used of")} <Money amount={budget} /></p>
    {used > budget && <Note isWarning>{t("You’ve passed your trip budget.")}</Note>}
    <FormActions>
      <DialogButton look="primary" renderDialog={(close) => <SpendingDialog onClose={close} />}>{t("Add spending")}</DialogButton>
      <ActionButton change={endTrip} message="Travel mode is off" onDone={onEnd} question={{ action: "End trip", text: "Your card goes back to how it was before you left.", title: "End this trip?" }}>{t("End trip")}</ActionButton>
    </FormActions>
  </Panel>;
}

const SpendingDialog = ({ onClose }: { readonly onClose: () => void }) => <FormDialog action="Add" change={(bank, { amount, name }, day) => addTripSpending(bank, { amount: toNumber(amount), name: name.trim() }, day)} getFields={() => SPENDING} initial={{ amount: "", name: "" }} message="Spending added" onClose={onClose} title="Add spending" />;

function SpendingPanel({ trip: { spent } }: TripProps) {
  const { showDay, t } = useTranslation();

  return <Panel>
    <h2>{t("Trip spending")}</h2>
    <DataTable columns={[{ name: t("What") }, { name: t("Date") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("Nothing spent yet")}>{t("Add what you pay to see how the budget is going.")}</Empty>} rows={spent.map(({ amount, date, name }, i) => ({ cells: [name, showDay(date), <Money key="amount" amount={amount} />], id: String(spent.length - i) }))} />
  </Panel>;
}

function TripCard({ trip }: TripProps) {
  const { showDay, t, tName } = useTranslation();

  const days = daysOf(trip);
  const daily = <><Money amount={trip.budget / days} /> {t("a day")}</>;

  return <MeshCard detail={showDay(trip.start)} mesh="dusk" name={tName(trip.place)} note={daily}>{t("{} days", days)}</MeshCard>;
}

function PlacePanels({ trip }: TripProps) {
  const { t, tName } = useTranslation();

  const { card } = useBank();

  const place = PLACES.find(({ name }) => name === trip.place);

  if (!place) return null;

  const { name, sell } = rateOf(place.code);

  return <>
    <Panel>
      <h2>{t("Good to know")}</h2>
      <Facts>
        <Fact name={t("Currency")}>{tName(name)}</Fact>
        <Fact name={t("Time there now")}>{timeIn(place.zone)}</Fact>
        <Fact name={t("Emergency number")}>{place.help}</Fact>
        <Fact name={t("Card abroad")}>{t(card.allowsOverseas ? "Ready" : "Off")}</Fact>
      </Facts>
    </Panel>
    <Panel>
      <h2>{t("Quick prices")}</h2>
      <Facts>{PRICES.map((price) => <Fact key={price} name={`${place.code} ${price}`}><Money amount={price * sell} /></Fact>)}</Facts>
    </Panel>
  </>;
}

const timeIn = (timeZone: string): string => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });
