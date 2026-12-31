import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { ActivityKind, Bank } from "@/domain/bank";
import { today } from "@/domain/day";
import { shareOfTotal } from "@/domain/insights";
import { toNumber } from "@/domain/money";
import { removeBudget, saveBudget, spentOn } from "@/domain/services";
import { DialogButton } from "@/features/actions/DialogButton";
import { InstantButton } from "@/features/actions/InstantButton";
import { amountText, type FieldList } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { BigAmount } from "@/ui/BigAmount";
import { Empty } from "@/ui/Empty";
import { Actions, RowBetween, Split, StackUp } from "@/ui/Layout";
import { Meter } from "@/ui/Meter";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";

import styles from "./BudgetPage.module.css";

const LIMIT: FieldList<"limit"> = [{ kind: "money", label: "Limit for 30 days, in LKR", missing: "Enter an amount above zero.", name: "limit" }];

const NAMES = { "Bill payment": "Bills and reloads", Transfer: "Transfers", "Card payment": "Card payments", Cash: "Cash", "Standing order": "Standing orders" } as const satisfies Partial<Record<ActivityKind, MessageKey>>;

const KINDS = Object.keys(NAMES) as readonly BudgetKind[];

type BudgetKind = keyof typeof NAMES;

interface BudgetDialogProps {
  readonly limit: number;

  readonly kind: BudgetKind;
  readonly onClose: () => void;
}

interface BudgetRowProps {
  readonly limit: number;

  readonly kind: BudgetKind;
}

export function BudgetPage() {
  const { t } = useTranslation();

  const bank = useBank();

  const rows = KINDS.map((kind) => ({ kind, limit: limitOf(bank, kind) }));
  const budgets = rows.filter(({ limit }) => limit > 0);
  const unused = rows.filter(({ limit }) => !limit);
  const total = budgets.reduce((sum, { limit }) => sum + limit, 0);
  const used = budgets.reduce((sum, { kind }) => sum + spentOn(bank, kind, today()), 0);

  return <FeaturePage name="Budget">
    <Split>
      <Panel>
        <h2>{t("Last 30 days")}</h2>
        {budgets.length ? <div className={styles.rows}>{budgets.map(({ kind, limit }) => <BudgetRow key={kind} kind={kind} limit={limit} />)}</div> : <Empty title={t("No budgets yet")}>{t("Add one to see how your spending compares.")}</Empty>}
      </Panel>
      <StackUp>
        <Panel>
          <BigAmount amount={Math.max(0, total - used)} isSmall name={t("Left across all budgets")} />
          <p className="small muted"><Money amount={used} /> {t("spent of")} <Money amount={total} /></p>
        </Panel>
        {unused.length > 0 && <Panel>
          <h2>{t("Add a budget")}</h2>
          <div className={styles.kinds}>{unused.map(({ kind }) => <DialogButton key={kind} renderDialog={(close) => <BudgetDialog kind={kind} limit={0} onClose={close} />} size="small">{t(NAMES[kind])}</DialogButton>)}</div>
        </Panel>}
      </StackUp>
    </Split>
  </FeaturePage>;
}

const limitOf = ({ budgets }: Bank, kind: BudgetKind): number => budgets.find(({ name }) => name === kind)?.limit ?? 0;

function BudgetRow({ limit, kind }: BudgetRowProps) {
  const { t } = useTranslation();

  const spent = spentOn(useBank(), kind, today());
  const isOver = spent > limit;
  const percent = shareOfTotal(spent, limit);
  const name = t(NAMES[kind]);

  return <div className="stack">
    <RowBetween>
      <strong>{name}</strong>
      <Actions>
        <DialogButton renderDialog={(close) => <BudgetDialog kind={kind} limit={limit} onClose={close} />} size="small">{t("Change")}</DialogButton>
        <InstantButton aria-label={t("Remove {} budget", name)} change={(bank) => removeBudget(bank, kind)} message="Budget removed" size="small">{t("Remove")}</InstantButton>
      </Actions>
    </RowBetween>
    <Meter label={t("{}% used", percent)} percent={percent} />
    <p className={isOver ? `small ${styles.over}` : "small muted"}><Money amount={spent} /> {t("of")} <Money amount={limit} />{isOver ? <>{t(". Over by")} <Money amount={spent - limit} /></> : <>{". "}<Money amount={limit - spent} /> {t("left")}</>}</p>
  </div>;
}

const BudgetDialog = ({ limit, kind, onClose }: BudgetDialogProps) => <FormDialog action="Save budget" change={(bank, values) => saveBudget(bank, kind, toNumber(values.limit))} getFields={() => LIMIT} initial={{ limit: amountText(limit) }} message="Budget saved" onClose={onClose} title={["{} budget", NAMES[kind]]} />;
