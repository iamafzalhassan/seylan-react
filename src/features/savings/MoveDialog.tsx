import type { Bank } from "@/domain/bank";
import { isPayer } from "@/domain/bank";
import { formatMoney, toNumber } from "@/domain/money";
import type { MoveWay } from "@/domain/savings";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import type { MessageKey, Text } from "@/i18n/message";

const AMOUNT: Field<NameOf<Values>> = { kind: "money", label: "Amount, in LKR", missing: "Enter an amount above zero.", name: "amount" };

const INITIAL = { amount: "", from: "salary" };

const WORDS: Readonly<Record<MoveWay, MoveWords>> = { in: { account: "Take it from", action: "Add money", message: "Money added", title: "Add to {}" }, out: { account: "Put it in", action: "Take out", message: "Money taken out", title: "Take from {}" } };

type Values = typeof INITIAL;

interface MoveWords {
  readonly account: MessageKey;
  readonly action: MessageKey;
  readonly message: MessageKey;
  readonly title: MessageKey;
}

interface MoveDialogProps {
  readonly most: number;

  readonly name: string;

  readonly change: (bank: Bank, amount: number, account: string, day: string) => Bank;
  readonly onClose: () => void;
  readonly text?: Text;
  readonly way: MoveWay;
}

export function MoveDialog({ most, name, change, onClose, text, way }: MoveDialogProps) {
  const { account, action, message, title } = WORDS[way];

  const getFields = ({ accounts }: Bank): FieldList<NameOf<Values>> => [AMOUNT, { accounts: accounts.filter(isPayer), kind: "account", label: account, name: "from" }];

  return <FormDialog action={action} change={(bank, { amount, from }, day) => change(bank, toNumber(amount), from, day)} check={(_, { amount }) => ({ amount: way === "out" && toNumber(amount) > most ? ["You can move up to LKR {}.", formatMoney(most)] : null })} getFields={getFields} initial={INITIAL} message={message} onClose={onClose} spends={way === "in"} title={[title, name]} {...text && { text }} />;
}
