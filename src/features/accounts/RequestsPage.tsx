import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Panel } from "@/ui/Panel";

export function RequestsPage() {
  const { showDay, t, tName } = useTranslation();

  const { requests } = useBank();

  return <FeaturePage name="Your requests"><Panel><DataTable columns={[{ name: t("Request") }, { name: t("Details") }, { name: t("Date") }, { name: t("Reference") }, { isNumber: true, name: t("Status") }]} empty={<Empty title={t("Nothing here yet")}>{t("New items will show up here.")}</Empty>} rows={requests.map(({ date, detail, ref, status, type }) => ({ cells: [tName(type), tName(detail), showDay(date), ref, <Chip key="status" isWaiting={status === "In review"}>{tName(status)}</Chip>], id: ref }))} /></Panel></FeaturePage>;
}
