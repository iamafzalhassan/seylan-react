import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Settings } from "@/domain/bank";
import { formatMoney, toNumber } from "@/domain/money";
import { updateSettings } from "@/domain/settings";
import { Flow } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf, Problems } from "@/features/form/fields";
import type { Message } from "@/i18n/message";

const MOST = 1000000;

const BILLS: LimitField = { hint: ["Up to LKR {} in this demo", "1,000,000"], kind: "amount", label: "Bills and government payments, each day", name: "billLimit" };

const TRANSFERS: LimitField = { hint: ["Up to LKR {} in this demo", "1,000,000"], kind: "amount", label: "Transfers to other people, each day", name: "transferLimit" };

type LimitField = Field<NameOf<Values>>;

type Values = ReturnType<typeof valuesOf>;

export function LimitsPage() {
  const { settings } = useBank();

  return <FeaturePage name="Limits"><Flow again="Edit again" change={(bank, { billLimit, transferLimit }) => updateSettings(bank, { billLimit: toNumber(billLimit), transferLimit: toNumber(transferLimit) })} check={check} getAction={() => "Save limits"} getFields={getFields} getResult={() => ({ text: "They apply from your next payment.", title: "Limits saved" })} hasReview={false} initial={valuesOf(settings)} intro="Lower limits mean less can be taken if someone gets into your account." needsCode /></FeaturePage>;
}

const check = (_: Bank, { billLimit, transferLimit }: Values): Problems<NameOf<Values>> => ({ billLimit: limitProblem(billLimit), transferLimit: limitProblem(transferLimit) });

const limitProblem = (limit: string): Message | null => toNumber(limit) > MOST ? ["Choose LKR {} or less.", "1,000,000"] : null;

const getFields = (): FieldList<NameOf<Values>> => [TRANSFERS, BILLS];

const valuesOf = ({ billLimit, transferLimit }: Settings) => ({ billLimit: formatMoney(billLimit), transferLimit: formatMoney(transferLimit) });
