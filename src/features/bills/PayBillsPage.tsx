import { useState } from "react";

import { useBank, useChangeBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, findAccount, isPayer } from "@/domain/bank";
import { payBillers } from "@/domain/bills";
import { today } from "@/domain/day";
import { billProblem, FROZEN } from "@/domain/limits";
import { formatMoney } from "@/domain/money";
import { CodeDialog } from "@/features/actions/CodeDialog";
import { AccountPick } from "@/features/form/AccountPick";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Message } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Empty } from "@/ui/Empty";
import { Field } from "@/ui/Field";
import { Narrow, Split } from "@/ui/Layout";
import { CheckRow, List } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { PickList } from "@/ui/PickList";
import { Slip } from "@/ui/Slip";
import { TextLink } from "@/ui/TextLink";
import { useToast } from "@/ui/ToastProvider";

import styles from "./PayBillsPage.module.css";

export function PayBillsPage() {
  const { showDay, t, tName } = useTranslation();

  const [isAsking, setIsAsking] = useState(false);

  const [from, setFrom] = useState("house");

  const [skipped, setSkipped] = useState<readonly string[]>([]);

  const bank = useBank();
  const toast = useToast();

  const due = bank.billers.filter((biller) => biller.due);

  const chosen = due.filter(({ id }) => !skipped.includes(id));

  const count = chosen.length;
  const total = chosen.reduce((sum, biller) => sum + biller.due, 0);

  const account = findAccount(bank, from);

  const problem = problemOf(bank, from, total);

  const finish = () => {
    setIsAsking(false);
    toast(t(count === 1 ? "{} bill paid" : "{} bills paid", count));
  };

  const fail = () => {
    setIsAsking(false);
    toast(t("Something went wrong"));
  };

  const { isPending, mutate } = useChangeBank(finish);

  const toggle = (id: string) => setSkipped(skipped.includes(id) ? skipped.filter((other) => other !== id) : [...skipped, id]);

  const pay = () => mutate((current, day) => payBillers(current, chosen.map(({ id }) => id), from, day), { onError: fail });

  if (!due.length || !account) return <FeaturePage name="Pay several bills"><CaughtUp /></FeaturePage>;

  const foot = <>
    {problem && <p className={styles.problem} role="alert">{t(...problem)}</p>}
    <Button disabled={!count || problem !== null} look="primary" onClick={() => setIsAsking(true)} size="wide">{t("Pay LKR {}", formatMoney(total))}</Button>
  </>;

  return <FeaturePage name="Pay several bills">
    <Split>
      <Panel>
        <h2>{t("Bills due")}</h2>
        <List>{due.map((biller) => <CheckRow key={biller.id} detail={t("{}, due {}", biller.company, showDay(biller.dueDate))} end={<Money amount={biller.due} />} isOn={!skipped.includes(biller.id)} onChange={() => toggle(biller.id)} title={tName(biller.nick)} />)}</List>
        <div className={styles.from}><Field groupLabel={t("Pay from")}><PickList>{bank.accounts.filter(isPayer).map((item) => <AccountPick key={item.id} account={item} checked={item.id === from} name="from" onChange={() => setFrom(item.id)} />)}</PickList></Field></div>
      </Panel>
      <Slip amount={total} foot={foot} label={t("Summary")} mesh={account.mesh} title={t(count === 1 ? "{} bill in one go" : "{} bills in one go", count)}><RowFacts rows={[{ name: "From", value: account.name }, { name: "Left after this", value: account.balance - total }]} /></Slip>
    </Split>
    {isAsking && <CodeDialog codeBy={bank.settings.codeBy} isBusy={isPending} onClose={() => setIsAsking(false)} onPass={pay} />}
  </FeaturePage>;
}

function problemOf(bank: Bank, from: string, total: number): Message | null {
  if (bank.safety.isFrozen) return FROZEN;
  return total > (findAccount(bank, from)?.balance ?? 0) ? ["There isn’t enough in this account."] : billProblem(bank, total, today());
}

function CaughtUp() {
  const { t } = useTranslation();

  return <Narrow><Panel><Empty title={t("You’re all caught up")}>{t("No saved bills are due. You can still")} <TextLink to="/bills/pay">{t("pay one ahead")}</TextLink>.</Empty></Panel></Narrow>;
}
