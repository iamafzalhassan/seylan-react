import { useState } from "react";

import { getRouteApi } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, isPayer } from "@/domain/bank";
import { payBill } from "@/domain/bills";
import { formatMoney, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { SearchForm } from "@/features/form/SearchForm";
import { useTranslation } from "@/i18n/LanguageProvider";
import { useEveryLanguage } from "@/i18n/useEveryLanguage";
import { ButtonLink } from "@/ui/ButtonLink";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";

import { checkBill, fromRow, leftRow } from "./billFields";
import { GOVERNMENT, GOVERNMENT_GROUPS, type GovernmentService } from "./government";

const AMOUNT: PayField = { kind: "amount", label: "Amount", name: "amount" };
const PAYER: PayField = { kind: "text", label: "Payer’s name", name: "payer" };
const PERIOD: PayField = { kind: "month", label: "Tax period", name: "period" };

const route = getRouteApi("/bank/bills/government");

type PayField = Field<NameOf<Values>>;

type Values = ReturnType<typeof createValues>;

interface ServiceProps {
  readonly service: GovernmentService;
}

export function GovernmentPage() {
  const search = route.useSearch();

  const service = GOVERNMENT.find(({ id }) => id === search.service);

  return <FeaturePage name="Government payments">{service ? <ServicePayment service={service} /> : <ServiceList />}</FeaturePage>;
}

function ServiceList() {
  const { t } = useTranslation();
  const inEveryLanguage = useEveryLanguage();

  const [group, setGroup] = useState("");
  const [query, setQuery] = useState("");

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  const found = GOVERNMENT.filter((service) => (!group || service.group === group) && words.every((word) => [service.name, service.office, service.group].map(inEveryLanguage).join(" ").includes(word)));

  return <StackUp>
    <Panel>
      <SearchForm all="All types" label="Type" onPick={setGroup} onSearch={setQuery} options={GOVERNMENT_GROUPS} picked={group} placeholder="Try “passport” or “fine”" query={query} />
      {found.length > 0 && <List>{found.map((service) => <ListRow key={service.id} detail={t(service.office)} end={<ButtonLink label={t("Pay {}", service.name)} search={{ service: service.id }} size="small" to="/bills/government">{t("Pay")}</ButtonLink>} title={t(service.name)} />)}</List>}
      {!found.length && <Empty title={t("No payment matches that")}>{t("Try a shorter word or choose all types.")}</Empty>}
    </Panel>
    <Note>{t("A sample list for the design. The real GovPay service covers more organisations.")}</Note>
  </StackUp>;
}

function ServicePayment({ service }: ServiceProps) {
  const { t } = useTranslation();

  const { customer } = useBank();

  return <StackUp>
    <div><ButtonLink size="small" to="/bills/government">{t("All government payments")}</ButtonLink></div>
    <Flow again="Pay again" change={(bank, values, day) => payBill(bank, { amount: toNumber(values.amount), account: values.from, name: service.name, group: "Government" }, day)} check={checkBill} getAction={({ amount }) => ["Pay LKR {}", formatMoney(toNumber(amount))]} getFields={(bank) => getFields(bank, service)} getPayee={() => service.name} getResult={() => ({ text: "This was a demo payment. Nothing was sent to the department.", title: "Payment made" })} getSlip={(bank, values) => getSlip(bank, values, service)} initial={createValues(customer)} needsCode prefix="PAY" spends warning="Government payments can’t be reversed here. Refunds go through the department." />
  </StackUp>;
}

function getFields({ accounts }: Bank, service: GovernmentService): FieldList<NameOf<Values>> {
  const head: PayField = { content: <ServiceHead service={service} />, id: "head", kind: "content" };
  const number: PayField = { kind: "text", label: service.number, name: "number" };
  const from: PayField = { accounts: accounts.filter(isPayer), kind: "accounts", label: "Pay from", name: "from" };
  return [head, number, service.hasPeriod && PERIOD, PAYER, AMOUNT, from];
}

function ServiceHead({ service: { name, office } }: ServiceProps) {
  const { t } = useTranslation();

  return <>
    <h2>{t(name)}</h2>
    <p className="muted">{t("Paid to: {}", office)}</p>
  </>;
}

const getSlip = (bank: Bank, values: Values, { name, office }: GovernmentService): FlowSlip => ({ amount: toNumber(values.amount), account: values.from, rows: [{ detail: office, name: "For", value: name }, fromRow(bank, values), leftRow(bank, values)], title: "You’re paying" });

const createValues = (payer: string) => ({ amount: "", from: "salary", number: "", payer, period: "" });
