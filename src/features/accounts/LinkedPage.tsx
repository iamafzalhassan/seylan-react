import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { linkAccount, moveFromLinked, unlinkAccount } from "@/domain/accounts";
import { type Account, accountName, type Bank, isReceiver } from "@/domain/bank";
import { digitsOf, formatMoney, maskNumber, toNumber } from "@/domain/money";
import { ActionButton } from "@/features/actions/ActionButton";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { type Field, type FieldList, leftIn, type NameOf, optionsOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { IconAvatar } from "@/ui/Avatar";
import { BigAmount } from "@/ui/BigAmount";
import { Empty } from "@/ui/Empty";
import { Narrow, StackUp } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";

import { OTHER_BANKS } from "./banks";

const LINK_FIELDS: readonly Field<NameOf<LinkValues>>[] = [{ isWide: true, kind: "select", label: "Bank", name: "bank", options: optionsOf(OTHER_BANKS) }, { kind: "digits", label: "Account number", least: 6, most: 16, name: "number", wrong: ["Enter {} to {} digits.", 6, 16] }, { hasBlank: false, kind: "select", label: "Account type", name: "kind", options: [{ label: "Savings", value: "savings" }, { label: "Current", value: "current" }] }, { kind: "check", label: "This account is in my name", must: "You can only link your own accounts.", name: "agree" }];

const LINK_VALUES = { agree: false, bank: "", kind: "savings", number: "" };

const SECTIONS = { list: "Linked accounts", link: "Link an account", move: "Bring money here" } as const;

type LinkValues = typeof LINK_VALUES;

type MoveValues = ReturnType<typeof createMove>;

export function LinkedPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("list");

  return <FeaturePage name="Other banks">
    <StackUp>
      <SectionSwitch label="Other banks" names={SECTIONS} onChange={setSection} value={section} />
      {section === "list" && <LinkedList />}
      {section === "link" && <LinkFlow />}
      {section === "move" && <MoveSection />}
    </StackUp>
  </FeaturePage>;
}

function LinkedList() {
  const { t } = useTranslation();

  const linked = linkedIn(useBank());

  return <StackUp>
    <Panel>
      <BigAmount amount={linked.reduce((sum, { balance }) => sum + balance, 0)} name={t("In other banks")} />
      {linked.length > 0 && <List>{linked.map((account) => <LinkedRow key={account.id} account={account} />)}</List>}
      {!linked.length && <Empty title={t("No linked accounts")}>{t("Link one to see it here and pay from it.")}</Empty>}
    </Panel>
    <Note>{t("You can pay by QR from a linked account. In the real service, this would run on JustPay, and the other bank would ask you to approve the link.")}</Note>
  </StackUp>;
}

const linkedIn = (bank: Bank): readonly Account[] => bank.accounts.filter(({ isLinked }) => isLinked);

function LinkedRow({ account: { balance, id, name, number } }: { readonly account: Account }) {
  const { t, tName } = useTranslation();

  const end = <>
    <Money amount={balance} />
    <ActionButton aria-label={t("Unlink {}", name)} change={(bank) => unlinkAccount(bank, id)} message="Account unlinked" question={{ action: "Unlink", text: "You won’t be able to pay from it here. The account itself stays open.", title: "Unlink this account?" }} size="small">{t("Unlink")}</ActionButton>
  </>;

  return <ListRow detail={maskNumber(number)} end={end} picture={<IconAvatar icon="bank" />} title={tName(name)} />;
}

const LinkFlow = () => <Flow again="Link another" change={(bank, values) => linkAccount(bank, { bank: values.bank, kind: values.kind, number: digitsOf(values.number) })} check={(bank, { number }) => ({ number: bank.accounts.some((account) => account.number === digitsOf(number)) ? ["This account is already here."] : null })} getAction={() => "Link this account"} getFields={() => LINK_FIELDS} getResult={() => ({ text: ["This demo gave it a made-up balance of LKR {}.", "25,000"], title: "Account linked" })} initial={LINK_VALUES} needsCode />;

function MoveSection() {
  const { t } = useTranslation();

  const [first] = linkedIn(useBank());

  if (!first) return <Narrow><Panel><Empty title={t("No linked accounts")}>{t("Link one first, then you can move money from it.")}</Empty></Panel></Narrow>;

  return <Flow again="Move more" change={(bank, values, day) => moveFromLinked(bank, { amount: toNumber(values.amount), from: values.from, to: values.to }, day)} getAction={({ amount }) => ["Move LKR {}", formatMoney(toNumber(amount))]} getFields={getMoveFields} getPayee={(bank, { to }) => accountName(bank, to)} getResult={() => ({ text: "This was a demo transfer. No real money moved.", title: "Money moved" })} getSlip={getMoveSlip} initial={createMove(first)} needsCode prefix="JP" spends />;
}

const createMove = ({ id }: Account) => ({ amount: "", from: id, to: "salary" });

const getMoveFields = (bank: Bank): FieldList<NameOf<MoveValues>> => [{ accounts: linkedIn(bank), kind: "accounts", label: "From", name: "from" }, { accounts: bank.accounts.filter(isReceiver), kind: "accounts", label: "To", name: "to" }, { kind: "amount", label: "Amount", name: "amount", quick: [5000, 10000, 25000] }];

const getMoveSlip = (bank: Bank, { amount, from, to }: MoveValues): FlowSlip => ({ amount: toNumber(amount), account: from, rows: [{ name: "From", value: bank.accounts.find(({ id }) => id === from)?.name }, { name: "To", value: bank.accounts.find(({ id }) => id === to)?.name }, { name: "Left there after this", value: leftIn(bank, from, amount) }], title: "Moving to Seylan" });
