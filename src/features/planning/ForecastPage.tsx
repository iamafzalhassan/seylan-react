import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { today } from "@/domain/day";
import { type ForecastItem, forecastOf, safeEachDay } from "@/domain/planning";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { Stat, Stats } from "@/ui/Stats";

import { BalanceRun } from "./BalanceRun";

export function ForecastPage() {
  const { showDay, t, tName } = useTranslation();

  const forecast = forecastOf(useBank(), today());

  const { items, left, start } = forecast;

  const cellsOf = (item: ForecastItem) => [tName(item.name), tName(item.kind), showDay(item.date), <Money key="amount" amount={item.amount} />, <Money key="left" amount={item.left} />];

  return <FeaturePage name="Bill forecast">
    <StackUp>
      <Panel>
        <Stats>
          <Stat name={t("Ready to spend now")}><Money amount={start} /></Stat>
          <Stat name={t("Still to go out")}><Money amount={start - left} /></Stat>
          <Stat name={t("Left on payday")}><Money amount={left} /></Stat>
          <Stat name={t("Safe to spend each day")}><Money amount={safeEachDay(forecast, today())} /></Stat>
        </Stats>
        {left < 0 && <Note isWarning>{t("You could run short before payday. Move some money or pay a bill later.")}</Note>}
        <BalanceRun forecast={forecast} />
      </Panel>
      <Panel>
        <h2>{t("Before your next salary")}</h2>
        <DataTable columns={[{ name: t("What") }, { name: t("Kind") }, { name: t("Date") }, { isNumber: true, name: t("Amount") }, { isLabelled: true, isNumber: true, name: t("Left after") }]} empty={<Empty title={t("Nothing coming up")}>{t("No payments are due before payday.")}</Empty>} rows={items.map((item, i) => ({ cells: cellsOf(item), id: String(i) }))} />
      </Panel>
    </StackUp>
  </FeaturePage>;
}
