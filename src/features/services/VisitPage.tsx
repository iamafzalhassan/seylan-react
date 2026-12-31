import { useState } from "react";

import { getRouteApi } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Visit } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { bookVisit, cancelVisit, visitProblem } from "@/domain/services";
import { ActionButton } from "@/features/actions/ActionButton";
import { Flow } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";

import { BRANCHES } from "./branches";

const DAYS_AHEAD = 60;

const TOWNS = BRANCHES.filter(({ kind }) => kind !== "ATM").map(({ town }) => town);

const BRANCH: VisitField = { kind: "select", label: "Branch", name: "branch", options: optionsOf(TOWNS) };

const REASON: VisitField = { kind: "select", label: "What’s it about?", name: "reason", options: optionsOf(["Open an account", "Loans", "Gold loans", "Cards", "Change my details", "Something else"]) };

const SECTIONS = { book: "New visit", list: "Your visits" } as const;

const TIME: VisitField = { kind: "segment", label: "Time", name: "time", options: optionsOf(["09:00", "10:00", "11:00", "13:00", "14:00"]) };

const route = getRouteApi("/bank/services/visit");

type Values = ReturnType<typeof createValues>;

type VisitField = Field<NameOf<Values>>;

export function VisitPage() {
  const { branch } = route.useSearch();

  const [section, setSection] = useState<keyof typeof SECTIONS>("book");

  return <FeaturePage name="Book a visit">
    <StackUp>
      <SectionSwitch label="Book a visit" names={SECTIONS} onChange={setSection} value={section} />
      {section === "book" ? <Flow again="Book another" change={bookVisit} check={(bank: Bank, { date, time }) => ({ date: date ? visitProblem(bank, date, time) : null })} getAction={() => "Book visit"} getFields={getFields} getResult={() => ({ text: "Bring your NIC. This is a demo, so no branch was told.", title: "Visit booked" })} initial={createValues(TOWNS.find((town) => town === branch) ?? "")} prefix="VIS" /> : <VisitList />}
    </StackUp>
  </FeaturePage>;
}

const getFields = (): FieldList<NameOf<Values>> => [BRANCH, REASON, { isWide: true, kind: "date", label: "Date", max: addDays(today(), DAYS_AHEAD), min: addDays(today(), 1), name: "date" }, TIME];

const createValues = (branch: string) => ({ branch, date: "", reason: "", time: "10:00" });

function VisitList() {
  const { showDay, t, tName } = useTranslation();

  const { visits } = useBank();

  const cellsOf = ({ branch, date, reason, ref, time }: Visit) => [tName(branch), tName(reason), showDay(date), time, ref, <ActionButton key="cancel" change={(bank) => cancelVisit(bank, ref)} message="Visit cancelled" question={{ action: "Cancel visit", text: "You can book another time whenever you like.", title: "Cancel this visit?" }} size="small">{t("Cancel")}</ActionButton>];

  return <Panel><DataTable columns={[{ name: t("Branch") }, { name: t("About") }, { name: t("Date") }, { name: t("Time") }, { name: t("Reference") }, { isNumber: true, name: t("Actions") }]} empty={<Empty title={t("No visits booked")}>{t("Book one and it will show up here.")}</Empty>} rows={visits.map((visit) => ({ cells: cellsOf(visit), id: visit.ref }))} /></Panel>;
}
