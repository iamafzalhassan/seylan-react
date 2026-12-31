import { useState } from "react";

import { FeaturePage } from "@/app/FeaturePage";
import { addMonths, today } from "@/domain/day";
import { HOLIDAYS, isWeekend } from "@/domain/services";
import { formatFullDay } from "@/i18n/dates";
import { useTranslation } from "@/i18n/LanguageProvider";
import { classNames } from "@/lib/classNames";
import { Button } from "@/ui/Button";
import { daysOfMonth, leadOf } from "@/ui/calendarDays";
import { Split } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { OutsideLink } from "@/ui/OutsideLink";
import { Panel } from "@/ui/Panel";
import { ColorKey } from "@/ui/ShareBar";

import styles from "./CalendarPage.module.css";

const LISTED = 6;

const FIRST = "2027-01-01";

const LAST = "2027-12-01";

const SOURCE = "https://www.cbsl.gov.lk/en/node/20573";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function CalendarPage() {
  const { language, showMonth, t } = useTranslation();

  const [month, setMonth] = useState(() => today().startsWith("2027") ? `${today().slice(0, 7)}-01` : FIRST);

  const upcoming = Object.entries(HOLIDAYS).filter(([day]) => day >= month).slice(0, LISTED);

  return <FeaturePage name="Bank calendar">
    <Split>
      <Panel>
        <div className={styles.head}>
          <Button disabled={month === FIRST} onClick={() => setMonth(addMonths(month, -1))} size="small">{t("Previous")}</Button>
          <h2 aria-live="polite">{showMonth(month)}</h2>
          <Button disabled={month === LAST} onClick={() => setMonth(addMonths(month, 1))} size="small">{t("Next")}</Button>
        </div>
        <div className={styles.month}>
          {WEEKDAYS.map((weekday) => <b key={weekday}>{t(weekday)}</b>)}
          {daysOfMonth(month).map((day, i) => <Day key={day} column={i ? undefined : leadOf(month)} day={day} />)}
        </div>
        <div className={styles.legend}>
          <span>
            <ColorKey color="var(--red)" />
            {t("Bank holiday")}
          </span>
          <span>
            <i className={styles.weekend} />
            {t("Weekend, closed")}
          </span>
        </div>
      </Panel>
      <Panel>
        <h2>{t("Next holidays")}</h2>
        <List>{upcoming.map(([day, name]) => <ListRow key={day} detail={formatFullDay(day, language)} title={t(name)} />)}</List>
        <p className="small muted">{t("Dates from the")} <OutsideLink to={SOURCE}>{t("Central Bank of Sri Lanka")}</OutsideLink>{t(". The government can change them.")}</p>
      </Panel>
    </Split>
  </FeaturePage>;
}

function Day({ column, day }: { readonly column: number | undefined; readonly day: string }) {
  const { t } = useTranslation();

  const holiday = HOLIDAYS[day];
  const look = holiday ? styles.holiday : isWeekend(day) && styles.off;

  return <div className={classNames(styles.day, look, day === today() && styles.today)} style={{ gridColumnStart: column }} title={holiday && t(holiday)}>
    {Number(day.slice(8))}
    {holiday && <small>{t(holiday)}</small>}
  </div>;
}
