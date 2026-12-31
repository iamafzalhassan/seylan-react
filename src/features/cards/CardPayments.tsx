import type { CardPayment } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Money } from "@/ui/Money";

export function CardPayments({ payments }: { readonly payments: readonly CardPayment[] }) {
  const { showDay, t, tName } = useTranslation();

  return <DataTable columns={[{ name: t("Where") }, { name: t("Category") }, { name: t("Date") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("Nothing here yet")}>{t("Card payments will show up here.")}</Empty>} rows={payments.map(({ amount, category, date, id, name }) => ({ cells: [tName(name), tName(category), showDay(date), <Money key="amount" amount={amount} />], id }))} />;
}
