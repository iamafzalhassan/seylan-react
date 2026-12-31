import { useState } from "react";

import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { paymentProblem } from "@/domain/limits";
import { lastSalary, sortSalary, splitOf, stopSorter } from "@/domain/planning";
import { Flow } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf, Problems } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Message } from "@/i18n/message";
import { ShareBar } from "@/ui/ShareBar";
import { useToast } from "@/ui/ToastProvider";

const DEFAULTS = { bills: 30, goal: "", saving: 20 } as const;

const SHARES = [0, 10, 20, 30, 40, 50, 60].map((share) => ({ label: `${share}%`, value: String(share) }));

const BILLS: SortField = { hasBlank: false, kind: "select", label: "For bills, into Household savings", name: "bills", options: SHARES };
const NOW: SortField = { kind: "check", label: "Sort my last salary now too", name: "isNow" };
const SAVING: SortField = { hasBlank: false, kind: "select", label: "For savings", name: "saving", options: SHARES };

type SortField = Field<NameOf<Values>>;

type Values = ReturnType<typeof valuesOf>;

export function PaydayPage() {
  const { t } = useTranslation();

  const [round, setRound] = useState(0);

  const bank = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const turnOff = () => {
    changeNow(stopSorter);
    setRound(round + 1);
    toast(t("Payday sorter is off"));
  };

  return <FeaturePage name="Payday sorter"><Flow key={round} again="Change the split" change={(current, { bills, goal, isNow, saving }, day) => sortSalary(current, { isNow, bills: Number(bills), saving: Number(saving), goal }, day)} check={checkSplit} getAction={() => "Save the split"} getFields={getFields} getResult={(_, { isNow }) => ({ text: "Your next salary will be split the same way.", title: isNow ? "Salary sorted" : "Split saved" })} hasReview={false} initial={valuesOf(bank)} intro="Split your salary the day it arrives, so bills and savings come first." needsCode {...bank.sorter && { extra: { name: "Turn it off", run: turnOff } }} /></FeaturePage>;
}

function valuesOf({ goals, sorter }: Bank) {
  const { bills, goal, saving } = sorter ?? DEFAULTS;
  return { isNow: false, bills: String(bills), goal: goal || (goals[0]?.id ?? ""), saving: String(saving) };
}

function checkSplit(bank: Bank, { bills, isNow, saving }: Values): Problems<NameOf<Values>> {
  const parts = splitOf(bank, Number(bills), Number(saving));
  return { isNow: isNow ? paymentProblem(bank, "salary", parts.bills + parts.saving) : null, saving: savingProblem(bank, Number(bills), Number(saving)) };
}

function savingProblem({ goals }: Bank, bills: number, saving: number): Message | null {
  if (bills + saving > 100) return ["The two shares can’t pass 100%."];
  return saving && !goals.length ? ["Create a savings goal first."] : null;
}

const getFields = ({ goals }: Bank, values: Values): FieldList<NameOf<Values>> => [BILLS, SAVING, goals.length > 0 && { hasBlank: false, isWide: true, kind: "select", label: "Savings goal", name: "goal", options: goals.map(({ id, name }) => ({ label: name, value: id })) }, { content: <SalaryBar values={values} />, id: "split", kind: "content" }, NOW];

function SalaryBar({ values: { bills, saving } }: { readonly values: Values }) {
  const { t } = useTranslation();

  const bank = useBank();

  const parts = splitOf(bank, Number(bills), Number(saving));

  return <ShareBar amount={lastSalary(bank)} parts={[{ amount: parts.bills, color: "#7d0a10", name: t("Bills") }, { amount: parts.saving, color: "#e31e26", name: t("Savings") }, { amount: Math.max(0, parts.rest), color: "#f0777b", name: t("To spend") }]} title={t("Your last salary")} />;
}
