import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Split as BillSplit } from "@/domain/bank";
import { toNumber } from "@/domain/money";
import { namesOf } from "@/domain/people";
import { createSplit, markPaid, shareOf } from "@/domain/qr";
import { InstantButton } from "@/features/actions/InstantButton";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { InlineForm } from "@/features/form/InlineForm";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Avatar } from "@/ui/Avatar";
import { BigAmount } from "@/ui/BigAmount";
import { Chip } from "@/ui/Chip";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Panel, PanelHead } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";

const NAME: SplitField = { kind: "text", label: "What was it for?", maxLength: 50, missing: "Enter what it was for.", name: "name", placeholder: "For example, Lunch" };
const TOTAL: SplitField = { kind: "money", label: "Total you paid, in LKR", missing: "Enter an amount above zero.", name: "total" };

const INITIAL: Values = { name: "", people: [], total: "" };

const SECTIONS = { fresh: "New split", open: "Your splits" } as const;

type SplitField = Field<NameOf<Values>>;

type Values = { readonly people: readonly string[]; readonly name: string; readonly total: string };

export function SplitPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("fresh");

  return <FeaturePage name="Split a bill">
    <StackUp>
      <SectionSwitch label="Split a bill" names={SECTIONS} onChange={setSection} value={section} />
      {section === "fresh" ? <NewSplit onDone={() => setSection("open")} /> : <SplitList />}
    </StackUp>
  </FeaturePage>;
}

const NewSplit = ({ onDone }: { readonly onDone: () => void }) => <InlineForm action="Ask for the money" change={(bank, { name, people, total }, day) => createSplit(bank, { total: toNumber(total), name: name.trim(), people: namesOf(bank, people) }, day)} check={(_, { people }) => ({ people: people.length ? null : ["Choose at least one person."] })} getFields={getFields} initial={INITIAL} message="Requests saved. Nobody was contacted in this demo." onDone={onDone} renderAside={(values) => <ShareSummary values={values} />} />;

const getFields = ({ people }: Bank): FieldList<NameOf<Values>> => [NAME, TOTAL, { kind: "people", label: "Split with", name: "people", people }];

function ShareSummary({ values: { people, total } }: { readonly values: Values }) {
  const { t } = useTranslation();

  const others = people.length;
  const paid = toNumber(total);

  const each = others ? shareOf(paid, others) : 0;

  return <aside aria-live="polite">
    <Panel>
      <BigAmount amount={each} isSmall name={t("Each person pays you")} />
      <RowFacts rows={[{ name: "Total", value: paid }, { name: "People, with you", value: String(others + 1) }, { name: "Your share", value: paid - each * others }]} />
    </Panel>
  </aside>;
}

function SplitList() {
  const { t } = useTranslation();

  const { splits } = useBank();

  if (!splits.length) return <Panel><Empty title={t("No splits yet")}>{t("Start one and it will show up here.")}</Empty></Panel>;

  return <StackUp>{splits.map((split) => <SplitPanel key={split.id} split={split} />)}</StackUp>;
}

function SplitPanel({ split: { date, id, name, shares } }: { readonly split: BillSplit }) {
  const { showDay, t, tName } = useTranslation();

  const left = shares.reduce((sum, { amount, isPaid }) => isPaid ? sum : sum + amount, 0);

  const paidButton = (place: number) => <InstantButton change={(bank) => markPaid(bank, id, place)} message="Marked as paid" size="small">{t("Mark as paid")}</InstantButton>;

  return <Panel>
    <PanelHead detail={showDay(date)} title={tName(name)}>
      <div className="right">
        <p>{left ? <Money amount={left} /> : t("All paid")}</p>
        {left > 0 && <p className="small muted">{t("still to come")}</p>}
      </div>
    </PanelHead>
    <List>{shares.map((share, i) => <ListRow key={`${share.name}${i}`} detail={<Money amount={share.amount} />} end={share.isPaid ? <Chip>{t("Paid")}</Chip> : paidButton(i)} picture={<Avatar name={share.name} />} title={share.name} />)}</List>
  </Panel>;
}
