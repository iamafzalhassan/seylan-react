import type { Bank } from "@/domain/bank";
import { today } from "@/domain/day";
import { billProblem } from "@/domain/limits";
import { toNumber } from "@/domain/money";
import { leftIn, type Row } from "@/features/form/fields";
import type { Message } from "@/i18n/message";

interface Paying {
  readonly amount: string;
  readonly from: string;
}

export const checkBill = (bank: Bank, { amount }: Paying): { readonly amount: Message | null } => ({ amount: billProblem(bank, toNumber(amount), today()) });

export const fromRow = (bank: Bank, { from }: Paying): Row => ({ name: "From", value: bank.accounts.find(({ id }) => id === from)?.name });

export const leftRow = (bank: Bank, { amount, from }: Paying): Row => ({ name: "Left after this", value: leftIn(bank, from, amount) });
