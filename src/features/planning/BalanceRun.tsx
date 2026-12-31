import { daysBetween, today } from "@/domain/day";
import type { Forecast } from "@/domain/planning";
import { useTranslation } from "@/i18n/LanguageProvider";
import { RowBetween } from "@/ui/Layout";

import styles from "./BalanceRun.module.css";

const DRAWN = 88;
const TOP = 6;

export function BalanceRun({ forecast: { end, items, left, start } }: { readonly forecast: Forecast }) {
  const { showDay, t, tName } = useTranslation();

  const low = Math.min(0, left);
  const span = Math.max(1, daysBetween(today(), end));

  const xOf = (day: string) => Math.max(0, daysBetween(today(), day)) / span * 100;
  const yOf = (amount: number) => TOP + (1 - (amount - low) / (start - low || 1)) * DRAWN;

  const line = `M0 ${yOf(start)}${items.map((item) => `H${xOf(item.date)}V${yOf(item.left)}`).join("")}H100`;

  return <div>
    <div aria-label={t("Your balance going down as each payment leaves. The table below lists them all.")} className={styles.run} role="img">
      <svg preserveAspectRatio="none" viewBox="0 0 100 100">
        <path className={styles.area} d={`${line}V100H0Z`} />
        <path className={styles.line} d={line} />
      </svg>
      {items.map((item, i) => <i key={i} style={{ left: `${xOf(item.date)}%`, top: `${yOf(item.left)}%` }} title={tName(item.name)} />)}
    </div>
    <div className="small muted">
      <RowBetween>
        <span>{t("Today")}</span>
        <span>{showDay(end)}</span>
      </RowBetween>
    </div>
  </div>;
}
