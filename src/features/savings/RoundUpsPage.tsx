import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { roundCents } from "@/domain/money";
import { updateRoundUps } from "@/domain/savings";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Narrow, Pair, Split, StackUp } from "@/ui/Layout";
import { ToggleRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { MoneyCard } from "@/ui/MoneyCard";
import { Panel } from "@/ui/Panel";
import { SelectField } from "@/ui/SelectField";
import { TextLink } from "@/ui/TextLink";
import { useToast } from "@/ui/ToastProvider";

const EXAMPLE = 480;
const ITEMS_SHOWN = 10;

const STEPS = [10, 50, 100, 500] as const;

export function RoundUpsPage() {
  const { goals } = useBank();

  return <FeaturePage name="Round-ups">{goals.length ? <RoundUps /> : <NoGoals />}</FeaturePage>;
}

function RoundUps() {
  const { t, tName } = useTranslation();

  const { goals, roundUps } = useBank();

  const { to, total } = roundUps;

  const goal = goals.find(({ id }) => id === roundUps.goal) ?? goals[0];
  const taken = Math.ceil(EXAMPLE / to) * to;

  return <Split>
    <StackUp>
      <PlanPanel goal={goal?.id ?? ""} />
      <LatestPanel />
    </StackUp>
    <StackUp>
      <MoneyCard amount={total} detail={tName(goal?.name ?? "")} mesh="rose" name={t("Saved with round-ups")} note={t("Small change adds up")} />
      <Panel>
        <h2>{t("For example")}</h2>
        <RowFacts rows={[{ name: "You pay", value: EXAMPLE }, { name: "We take", value: taken }, { name: "You save", value: roundCents(taken - EXAMPLE) }]} />
      </Panel>
    </StackUp>
  </Split>;
}

function PlanPanel({ goal }: { readonly goal: string }) {
  const { t, tName } = useTranslation();

  const { goals, roundUps } = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const change = (changes: Partial<Bank["roundUps"]>, message: MessageKey) => {
    changeNow((bank) => updateRoundUps(bank, { goal, ...changes }));
    toast(t(message));
  };

  return <Panel>
    <ToggleRow detail={t("We round up each bill and QR payment and save the change.")} isOn={roundUps.isOn} onChange={(isOn) => change({ isOn }, isOn ? "Round-ups are on" : "Round-ups are off")} title={t("Round up my payments")} />
    <Pair>
      <SelectField label={t("Round up to the next")} onChange={(event) => change({ to: Number(event.target.value) }, "Changes saved")} options={STEPS.map((step) => ({ label: `LKR ${step}`, value: String(step) }))} value={String(roundUps.to)} />
      <SelectField label={t("Save it in")} onChange={(event) => change({ goal: event.target.value }, "Changes saved")} options={goals.map(({ id, name }) => ({ label: tName(name), value: id }))} value={goal} />
    </Pair>
  </Panel>;
}

function LatestPanel() {
  const { showDay, t, tName } = useTranslation();

  const { items } = useBank().roundUps;

  return <Panel>
    <h2>{t("Latest round-ups")}</h2>
    <DataTable columns={[{ name: t("Payment") }, { name: t("Date") }, { isNumber: true, name: t("Saved") }]} empty={<Empty title={t("No round-ups yet")}>{t("Turn this on, then pay a bill or a shop.")}</Empty>} rows={items.slice(0, ITEMS_SHOWN).map(({ amount, date, name }, i) => ({ cells: [tName(name), showDay(date), <Money key="saved" amount={amount} />], id: String(items.length - i) }))} />
  </Panel>;
}

function NoGoals() {
  const { t } = useTranslation();

  return <Narrow><Panel><Empty title={t("Create a goal first")}>{t("Round-ups need somewhere to go.")} <TextLink to="/savings/goals">{t("See savings goals")}</TextLink></Empty></Panel></Narrow>;
}
