import type { ReactNode } from "react";

import { useBank } from "@/api/queries";
import { accountName, type Transfer } from "@/domain/bank";
import { maskNumber } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Money } from "@/ui/Money";

interface PayeeCellProps {
  readonly bank: string;
  readonly name: string;
  readonly note?: string;
  readonly number: string;
}

interface ScheduledTableProps {
  readonly transfers: readonly Transfer[];

  readonly empty: ReactNode;
  readonly renderStatus: (transfer: Transfer) => ReactNode;
}

export function PayeeCell({ bank, name, note, number }: PayeeCellProps) {
  const { tName } = useTranslation();

  return <>
    {tName(name)}
    <p className="small muted">{`${tName(bank)} ${maskNumber(number)}`}</p>
    {note && <p className="small muted">{note}</p>}
  </>;
}

export function ScheduledTable({ transfers, empty, renderStatus }: ScheduledTableProps) {
  const { showDay, t, tName } = useTranslation();

  const bank = useBank();

  const cellsOf = (transfer: Transfer) => [<PayeeCell key="to" bank={transfer.bank} name={transfer.to} number={transfer.number} />, tName(accountName(bank, transfer.from)), showDay(transfer.date), renderStatus(transfer), <Money key="amount" amount={transfer.amount} />];

  return <DataTable columns={[{ name: t("To") }, { name: t("From") }, { name: t("Send date") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={empty} rows={transfers.map((transfer) => ({ cells: cellsOf(transfer), id: transfer.ref }))} />;
}
