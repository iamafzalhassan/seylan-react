import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { findAccount, isReceiver } from "@/domain/bank";
import { maskNumber, toNumber } from "@/domain/money";
import { qrPath } from "@/domain/qrCode";
import { AccountPick } from "@/features/form/AccountPick";
import { useTranslation } from "@/i18n/LanguageProvider";
import { saveFile } from "@/lib/saveFile";
import { Button } from "@/ui/Button";
import { Field } from "@/ui/Field";
import { FormRows } from "@/ui/FormRows";
import { Pair, Split } from "@/ui/Layout";
import { Mesh } from "@/ui/Mesh";
import { Money } from "@/ui/Money";
import { MoneyField } from "@/ui/MoneyField";
import { OptionalLabel } from "@/ui/OptionalLabel";
import { Panel } from "@/ui/Panel";
import { PickList } from "@/ui/PickList";
import { QrCode } from "@/ui/QrCode";
import { TextField } from "@/ui/TextField";
import { useToast } from "@/ui/ToastProvider";

import { demoCode } from "./shops";

import styles from "./MyCodePage.module.css";

const NOTE_LENGTH = 40;
const NOTE_IN_CODE = 18;

interface CodeCardProps {
  readonly amount: number;

  readonly account: string;
  readonly note: string;
}

export function MyCodePage() {
  const { t } = useTranslation();

  const [account, setAccount] = useState("salary");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const { accounts } = useBank();

  return <FeaturePage name="Your QR code">
    <Split>
      <Panel>
        <p className={styles.lead}>{t("Show this to someone and they can pay you without typing your account number.")}</p>
        <FormRows onSubmit={(event) => event.preventDefault()}>
          <Field groupLabel={t("Pay into")}><PickList>{accounts.filter(isReceiver).map((item) => <AccountPick key={item.id} account={item} checked={item.id === account} name="account" onChange={() => setAccount(item.id)} />)}</PickList></Field>
          <Pair>
            <MoneyField label={<OptionalLabel text={t("Amount")} />} name="amount" onChange={setAmount} placeholder={t("Let them choose")} value={amount} />
            <TextField label={<OptionalLabel text={t("What it’s for")} />} maxLength={NOTE_LENGTH} name="note" onChange={(event) => setNote(event.target.value)} value={note} />
          </Pair>
        </FormRows>
      </Panel>
      <CodeCard account={account} amount={toNumber(amount)} note={note} />
    </Split>
  </FeaturePage>;
}

function CodeCard({ amount, account: id, note }: CodeCardProps) {
  const { t, tName } = useTranslation();

  const bank = useBank();
  const toast = useToast();

  const account = findAccount(bank, id);

  if (!account) return null;

  const text = demoCode([`acct=${account.number.slice(-4)}`, amount > 0 && `amt=${amount.toFixed(2)}`, plainText(note)].filter(Boolean).join("; "));

  const save = () => {
    saveFile("seylan-demo-qr.svg", new Blob([drawingOf(text)], { type: "image/svg+xml" }));
    toast(t("QR code saved"));
  };

  return <Mesh className={styles.card} mesh={account.mesh}>
    <p className={styles.name}>{bank.customer}</p>
    <p>{`${tName(account.name)} ${maskNumber(account.number)}`}</p>
    <div className={styles.box}><QrCode text={text} /></div>
    <p className={styles.amount}>{amount > 0 ? <Money amount={amount} /> : t("Any amount")}</p>
    {note && <p className="truncate">{note}</p>}
    <Button className={styles.save} onClick={save}>{t("Save image")}</Button>
  </Mesh>;
}

const plainText = (text: string): string => text.normalize("NFKD").replace(/[^\x20-\x7e]/g, "").slice(0, NOTE_IN_CODE);

function drawingOf(text: string): string {
  const code = qrPath(text);
  return code ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${code.size} ${code.size}"><path fill="#fff" d="M0 0h${code.size}v${code.size}H0z"/><path fill="#17191e" shape-rendering="crispEdges" d="${code.path}"/></svg>` : "";
}
