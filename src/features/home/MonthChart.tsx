import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

import { toDate } from "@/domain/day";
import type { MonthMoney } from "@/domain/insights";
import { monthNames } from "@/i18n/dates";
import { useTranslation } from "@/i18n/LanguageProvider";
import { useWidth } from "@/lib/useWidth";
import { Money } from "@/ui/Money";
import { ColorKey } from "@/ui/ShareBar";

import styles from "./MonthChart.module.css";

const EDGE = 14;
const FIRST_WIDTH = 640;
const LEAST_CEILING = 300_000;
const NARROW = 520;
const STEP = 100_000;
const TIP_WIDTH = 178;

const PAD = { bottom: 30, left: 8, right: 48, top: 16 } as const;

const STEPS_BY_KEY: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 };

const TICKS = [0, 1, 2, 3] as const;

interface MonthChartProps {
  readonly months: readonly MonthMoney[];
}

export function MonthChart({ months }: MonthChartProps) {
  const { language, showMonth, t } = useTranslation();

  const boxRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState<number | null>(null);

  const width = useWidth(boxRef, FIRST_WIDTH);

  const ceiling = Math.max(LEAST_CEILING, Math.ceil(Math.max(...months.flatMap(({ received, spent }) => [received, spent])) / STEP) * STEP);
  const height = width < NARROW ? 210 : 250;
  const last = months.length - 1;
  const labelGap = width < NARROW ? 2 : 1;
  const shown = active ?? last;

  const current = months[shown];

  const xOf = (index: number) => PAD.left + EDGE + index * (width - PAD.left - PAD.right - EDGE * 2) / last;
  const yOf = (amount: number) => PAD.top + (1 - amount / ceiling) * (height - PAD.top - PAD.bottom);

  const curveOf = (amounts: readonly number[]) => amounts.map((amount, i) => {
    const middle = (xOf(i - 1) + xOf(i)) / 2;
    return i ? `C${middle} ${yOf(amounts[i - 1] ?? 0)} ${middle} ${yOf(amount)} ${xOf(i)} ${yOf(amount)}` : `M${xOf(0)} ${yOf(amount)}`;
  }).join("");

  const point = ({ clientX, currentTarget }: PointerEvent<SVGSVGElement>) => {
    const x = clientX - currentTarget.getBoundingClientRect().left;
    const nearest = Math.round((x - xOf(0)) / (xOf(1) - xOf(0)));
    setActive(Math.min(last, Math.max(0, nearest)));
  };

  const press = (event: KeyboardEvent) => {
    const step = STEPS_BY_KEY[event.key];
    if (!step) return;
    event.preventDefault();
    setActive(Math.min(last, Math.max(0, shown + step)));
  };

  const hide = () => setActive(null);

  const tipSide = xOf(shown) > width / 2 ? { right: Math.min(width - xOf(shown) + EDGE, width - TIP_WIDTH) } : { left: xOf(shown) + EDGE };

  return <div ref={boxRef} className={styles.chart}>
    <svg aria-label={t("Money in and money out over the last {} months. Use the left and right arrow keys to read each month.", months.length)} height={height} onBlur={hide} onFocus={({ currentTarget }) => currentTarget.matches(":focus-visible") && setActive(shown)} onKeyDown={press} onPointerLeave={hide} onPointerMove={point} role="img" tabIndex={0} viewBox={`0 0 ${width} ${height}`}>
      {TICKS.map((tick) => <g key={tick}>
        <line className={styles.grid} x1={PAD.left} x2={width - PAD.right} y1={yOf(tick * ceiling / 3)} y2={yOf(tick * ceiling / 3)} />
        <text className="money" textAnchor="end" x={width} y={yOf(tick * ceiling / 3) + 4}>{tick ? `${Math.round(tick * ceiling / 3000)}k` : "0"}</text>
      </g>)}
      {months.map(({ month }, i) => (last - i) % labelGap === 0 && <text key={month} textAnchor="middle" x={xOf(i)} y={height - 6}>{monthNames(language)[toDate(`${month}-01`).getMonth()]}</text>)}
      {active !== null && <line className={styles.cross} x1={xOf(active)} x2={xOf(active)} y1={PAD.top} y2={height - PAD.bottom} />}
      <path className={styles.in} d={curveOf(months.map(({ received }) => received))} />
      <path className={styles.out} d={curveOf(months.map(({ spent }) => spent))} />
      {current && <circle className={styles.dotIn} cx={xOf(shown)} cy={yOf(current.received)} r="5" />}
      {current && <circle className={styles.dotOut} cx={xOf(shown)} cy={yOf(current.spent)} r="5" />}
    </svg>
    <div role="status">{active !== null && current && <div className={styles.tip} style={{ ...tipSide, bottom: PAD.bottom + 8 }}>
      <strong>{showMonth(current.month)}</strong>
      <div>
        <ColorKey color="var(--blue)" />
        {t("In")}
        <b><Money amount={current.received} /></b>
      </div>
      <div>
        <ColorKey color="var(--red)" />
        {t("Out")}
        <b><Money amount={current.spent} /></b>
      </div>
    </div>}</div>
  </div>;
}
