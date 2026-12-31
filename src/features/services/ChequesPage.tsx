import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, type Cheque, isPayer } from "@/domain/bank";
import { digitsOf } from "@/domain/money";
import { addRequest } from "@/domain/requests";
import { chequeProblem, stopCheque } from "@/domain/services";
import { Flow } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";

const BOOK = { account: "salary", leaves: "25", way: "Collect at branch" };

const LEAVES: Field<NameOf<BookValues>> = { kind: "segment", label: "Number of cheques", name: "leaves", options: optionsOf(["10", "25", "50"]) };

const SECTIONS = { list: "Your cheques", book: "Order a cheque book", stop: "Stop a cheque" } as const;

const STOP = { number: "", why: "" };

const STOP_FIELDS: FieldList<NameOf<typeof STOP>> = [{ kind: "digits", label: "Cheque number", least: 6, most: 6, name: "number", placeholder: "000116", wrong: ["Enter the 6 digits on the cheque."] }, { kind: "select", label: "Why are you stopping it?", name: "why", options: optionsOf(["Lost", "Stolen", "Wrong details", "Payment no longer needed"]) }];

const WAY: Field<NameOf<BookValues>> = { kind: "segment", label: "How would you like to get it?", name: "way", options: optionsOf(["Collect at branch", "Registered post"]) };

type BookValues = typeof BOOK;

export function ChequesPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("list");

  return <FeaturePage name="Cheques">
    <StackUp>
      <SectionSwitch label="Cheques" names={SECTIONS} onChange={setSection} value={section} />
      {section === "list" && <ChequeList />}
      {section === "book" && <BookFlow />}
      {section === "stop" && <StopFlow />}
    </StackUp>
  </FeaturePage>;
}

function ChequeList() {
  const { showDay, t, tName } = useTranslation();

  const { cheques } = useBank();

  const cellsOf = ({ amount, date, number, payee, status }: Cheque) => [number, tName(payee), date ? showDay(date) : t("Not used"), <Chip key="status" isWaiting={status !== "Cleared"}>{tName(status)}</Chip>, amount ? <Money key="amount" amount={amount} /> : t("None")];

  return <Panel><DataTable columns={[{ name: t("Cheque") }, { name: t("Paid to") }, { name: t("Date") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("Nothing here yet")}>{t("New items will show up here.")}</Empty>} rows={cheques.map((cheque) => ({ cells: cellsOf(cheque), id: cheque.number }))} /></Panel>;
}

const BookFlow = () => <Flow again="Order another" change={(bank, { leaves, way }, day) => addRequest(bank, { detail: `${leaves} cheques, ${way.toLowerCase()}`, type: "Cheque book" }, day)} getAction={() => "Order cheque book"} getFields={bookFields} getResult={() => ({ text: "You can follow it under Your requests.", title: "Cheque book ordered" })} initial={BOOK} prefix="REQ" />;

const bookFields = ({ accounts }: Bank): FieldList<NameOf<BookValues>> => [{ accounts: accounts.filter(isPayer), kind: "accounts", label: "Account", name: "account" }, LEAVES, WAY];

const StopFlow = () => <Flow again="Stop another" change={(bank, { number }) => stopCheque(bank, digitsOf(number))} check={(bank, { number }) => ({ number: chequeProblem(bank, digitsOf(number)) })} getAction={() => "Stop this cheque"} getFields={() => STOP_FIELDS} getResult={() => ({ text: "This was a demo. Nothing was sent to the bank.", title: "Cheque stopped" })} initial={STOP} needsCode prefix="CHQ" warning="A stopped cheque can’t be used again. Cheques that have cleared can’t be stopped." />;
