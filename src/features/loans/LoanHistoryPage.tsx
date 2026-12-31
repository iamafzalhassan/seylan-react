import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { LoanEvent } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";

export function LoanHistoryPage() {
  const { showDay, t, tName } = useTranslation();

  const { loanEvents } = useBank();

  const cellsOf = ({ amount, date, name, ref, status, type }: LoanEvent) => [tName(name), tName(type), showDay(date), ref, <Chip key="status">{tName(status)}</Chip>, <Money key="amount" amount={amount} />];

  return <FeaturePage name="Loan history"><Panel><DataTable columns={[{ name: t("Loan") }, { name: t("Type") }, { name: t("Date") }, { name: t("Reference") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No loan payments yet")}>{t("Loan payments will show up here.")}</Empty>} rows={loanEvents.map((event) => ({ cells: cellsOf(event), id: event.ref }))} /></Panel></FeaturePage>;
}
