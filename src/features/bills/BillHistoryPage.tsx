import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Payment } from "@/domain/bank";
import { SearchForm } from "@/features/form/SearchForm";
import { ReceiptButton } from "@/features/receipt/ReceiptButton";
import { paymentReceipt } from "@/features/receipt/receipts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";

const GROUPS: readonly Payment["group"][] = ["Bill", "Reload", "Government", "ETF", "Giving"];

export function BillHistoryPage() {
  const { showDay, t, tName } = useTranslation();

  const [group, setGroup] = useState("");
  const [query, setQuery] = useState("");

  const bank = useBank();

  const found = bank.payments.filter((payment) => `${payment.name} ${payment.ref}`.toLowerCase().includes(query.trim().toLowerCase()) && (!group || payment.group === group));

  const cellsOf = (payment: Payment) => [tName(payment.name), tName(payment.group), showDay(payment.date), payment.ref, tName(accountName(bank, payment.from)), <ReceiptButton key="receipt" aria-label={`${t("View")}, ${t("Receipt for {}", payment.name)}`} receipt={paymentReceipt(bank, payment)} size="small">{t("View")}</ReceiptButton>, <Money key="amount" amount={payment.amount} />];

  return <FeaturePage name="Payment history">
    <Panel>
      <SearchForm all="All" label="Type" onPick={setGroup} onSearch={setQuery} options={GROUPS} picked={group} placeholder="Name or reference" query={query} />
      <DataTable columns={[{ name: t("Paid to") }, { name: t("Type") }, { name: t("Date") }, { name: t("Reference") }, { name: t("From") }, { name: t("Receipt") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No payments match")}>{t("Try another search or type.")}</Empty>} rows={found.map((payment) => ({ cells: cellsOf(payment), id: payment.ref }))} />
    </Panel>
  </FeaturePage>;
}
