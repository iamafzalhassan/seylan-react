import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, isPayer, type RecipientKind, type Transfer } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { DialogButton } from "@/features/actions/DialogButton";
import type { Row } from "@/features/form/fields";
import { RowFacts } from "@/features/form/RowFacts";
import { ReceiptButton } from "@/features/receipt/ReceiptButton";
import { transferReceipt } from "@/features/receipt/receipts";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { DatePicker } from "@/ui/DatePicker";
import { Dialog } from "@/ui/Dialog";
import { Empty } from "@/ui/Empty";
import { Filters } from "@/ui/Filters";
import { FormActions } from "@/ui/FormActions";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SelectField } from "@/ui/SelectField";
import { TextField } from "@/ui/TextField";

import { PayeeCell } from "./TransferRows";

import styles from "./TransferHistoryPage.module.css";

const DAYS_SHOWN = 30;

const KINDS: Readonly<Record<RecipientKind, MessageKey>> = { new: "Someone new", own: "My accounts", saved: "Beneficiary" };

interface TransferFilter {
  readonly end: string;
  readonly from: string;
  readonly kind: string;
  readonly query: string;
  readonly start: string;
}

interface TransferDialogProps {
  readonly onClose: () => void;

  readonly transfer: Transfer;
}

export function TransferHistoryPage() {
  const { showDay, t, tName } = useTranslation();

  const [filter, setFilter] = useState<TransferFilter>(() => ({ end: "", from: "", kind: "", query: "", start: addDays(today(), -DAYS_SHOWN) }));

  const bank = useBank();

  const found = bank.transfers.filter((transfer) => isMatch(transfer, filter)).toSorted((a, b) => b.date.localeCompare(a.date));

  const change = (changes: Partial<TransferFilter>) => setFilter({ ...filter, ...changes });

  const cellsOf = (transfer: Transfer) => [<PayeeCell key="to" bank={transfer.bank} name={transfer.to} number={transfer.number} />, tName(accountName(bank, transfer.from)), showDay(transfer.date), <DialogButton key="id" aria-label={t("Details of transfer {}", transfer.ref)} look="link" renderDialog={(close) => <TransferDialog onClose={close} transfer={transfer} />}>{transfer.ref}</DialogButton>, <Chip key="status" isWaiting={transfer.status !== "Sent"}>{tName(transfer.status)}</Chip>, <Money key="amount" amount={transfer.amount} />];

  return <FeaturePage name="Transfer history">
    <Panel>
      <Filters>
        <TextField label={t("Search")} onChange={(event) => change({ query: event.target.value })} placeholder={t("Name, bank, account number or ID")} type="search" value={filter.query} />
        <SelectField label={t("From account")} onChange={(event) => change({ from: event.target.value })} options={[{ label: t("All"), value: "" }, ...bank.accounts.filter(isPayer).map(({ id, name }) => ({ label: tName(name), value: id }))]} value={filter.from} />
        <SelectField label={t("Sent to")} onChange={(event) => change({ kind: event.target.value })} options={[{ label: t("Anyone"), value: "" }, ...(["own", "saved", "new"] as const).map((kind) => ({ label: t(KINDS[kind]), value: kind }))]} value={filter.kind} />
        <DatePicker label={t("Start date")} onChange={(start) => change({ start })} value={filter.start} />
        <DatePicker label={t("End date")} onChange={(end) => change({ end })} value={filter.end} />
      </Filters>
      <DataTable columns={[{ name: t("To") }, { name: t("From") }, { name: t("Date") }, { name: t("Transfer ID") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No transfers match")}>{t("Try a wider date range or clear a filter.")}</Empty>} rows={found.map((transfer) => ({ cells: cellsOf(transfer), id: transfer.ref }))} />
    </Panel>
  </FeaturePage>;
}

const isMatch = ({ bank, date, from, kind, number, ref, status, to }: Transfer, filter: TransferFilter): boolean => status !== "Scheduled" && `${to} ${ref} ${bank} ${number}`.toLowerCase().includes(filter.query.trim().toLowerCase()) && (!filter.from || from === filter.from) && (!filter.kind || kind === filter.kind) && (!filter.start || date >= filter.start) && (!filter.end || date <= filter.end);

function TransferDialog({ onClose, transfer }: TransferDialogProps) {
  const { t } = useTranslation();

  const bank = useBank();

  const { amount, date, kind, ref, status, to } = transfer;

  const receipt = transferReceipt(bank, transfer);

  const [from, payee, payeeBank, ...others] = receipt.rows;

  const rows = [{ name: "Status", value: status }, { name: "Date", value: { day: date } }, from, payee, payeeBank, { name: "Type", value: KINDS[kind] }, ...others, { name: "Transfer ID", value: ref }].filter((row): row is Row => Boolean(row?.value));

  return <Dialog onClose={onClose} title={t("Transfer to {}", to)}>
    <p className={styles.amount}><Money amount={amount} /></p>
    <RowFacts rows={rows} />
    <FormActions align="end">
      <Button onClick={onClose}>{t("Close")}</Button>
      {status === "Sent" && <ReceiptButton look="primary" receipt={receipt}>{t("View receipt")}</ReceiptButton>}
    </FormActions>
  </Dialog>;
}
