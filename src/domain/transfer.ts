import type { Message } from "@/i18n/message";

import { type Bank, findAccount, isPayer, isReceiver, type Transfer } from "./bank";
import { addDays } from "./day";
import { HOME_BANK, isToOtherBank, type Recipient, recipientOf, type TransferDraft } from "./draft";
import { credit, debit } from "./ledger";
import { FROZEN, leftToSend, paymentProblem } from "./limits";
import { formatMoney, toNumber } from "./money";

const CEFTS_LIMIT = 5_000_000;
const FIRST_REF = 20_000;

type TransferProblems = Readonly<Partial<Record<keyof TransferDraft, Message>>>;

interface SentTransfer {
  readonly bank: Bank;

  readonly transfer: Transfer;
}

export function sendTransfer(bank: Bank, draft: TransferDraft, day: string): SentTransfer {
  const problems = Object.keys(checkTransfer(bank, draft, day));
  const recipient = recipientOf(bank, draft);
  if (problems.length || !recipient) throw new Error(`Transfer refused: ${problems.join(", ")}`);
  const counter = bank.counter + 1;
  const isNow = draft.when === "now";
  const isOwn = draft.kind === "own";
  const transfer: Transfer = { amount: toNumber(draft.amount), bank: recipient.bank, branch: recipient.branch, date: isNow ? day : draft.date, from: draft.from, number: recipient.number, purpose: isOwn ? "" : draft.purpose, ref: `SEY-${FIRST_REF + counter}`, theirRef: isOwn ? "" : draft.theirRef, to: recipient.name, yourRef: draft.yourRef, kind: draft.kind, status: isNow ? "Sent" : "Scheduled" };
  const moved = isNow ? moveMoney(bank, draft, transfer, day) : bank;
  return { bank: { ...keepRecipient(moved, draft, recipient), counter, transfers: [transfer, ...bank.transfers] }, transfer };
}

export function checkTransfer(bank: Bank, draft: TransferDraft, day: string): TransferProblems {
  const problems: Partial<Record<keyof TransferDraft, Message | null>> = { ...checkRecipient(bank, draft), amount: checkAmount(bank, draft, day), date: draft.when === "later" && draft.date < addDays(day, 1) ? ["Choose a date from tomorrow onwards."] : null, from: bank.accounts.some((account) => account.id === draft.from && isPayer(account)) ? null : ["Choose an account."] };
  return Object.fromEntries(Object.entries(problems).filter(([, problem]) => problem));
}

function checkRecipient(bank: Bank, draft: TransferDraft): Partial<Record<keyof TransferDraft, Message | null>> {
  if (draft.kind === "own") return { own: draft.own !== draft.from && bank.accounts.some((account) => account.id === draft.own && isReceiver(account)) ? null : ["Choose an account."] };
  const notes = { purpose: draft.purpose ? null : ["Choose a purpose."], theirRef: draft.theirRef.trim() ? null : ["Enter a reference."] } satisfies Partial<Record<keyof TransferDraft, Message | null>>;
  if (draft.kind === "saved") return { ...notes, person: recipientOf(bank, draft) ? null : ["Choose a beneficiary."] };
  return { ...notes, branch: draft.bank !== HOME_BANK && !draft.branch.trim() ? ["Enter the branch."] : null, name: draft.name.trim() ? null : ["Enter the name on the account."], number: /^\d{6,19}$/.test(recipientOf(bank, draft)?.number ?? "") ? null : ["Enter {} to {} digits.", 6, 19] };
}

function checkAmount(bank: Bank, draft: TransferDraft, day: string): Message | null {
  const amount = toNumber(draft.amount);
  const isNow = draft.when === "now";
  const left = leftToSend(bank, day);
  const problem = isNow ? paymentProblem(bank, draft.from, amount) : null;
  if (bank.safety.isFrozen) return FROZEN;
  if (amount <= 0) return ["Enter an amount."];
  if (problem) return problem;
  if (isToOtherBank(bank, draft) && draft.speed === "CEFTS" && amount > CEFTS_LIMIT) return ["CEFTS allows up to LKR {} per transfer. Choose SLIPS or send less.", CEFTS_LIMIT.toLocaleString("en-LK")];
  return isNow && draft.kind !== "own" && amount > left ? ["That would pass your daily limit. You can send LKR {} more today, or change it in Settings.", formatMoney(left)] : null;
}

function moveMoney(bank: Bank, draft: TransferDraft, { amount, from, to }: Transfer, day: string): Bank {
  const isOwn = draft.kind === "own";
  const paid = debit(bank, { amount, account: from, name: to, kind: isOwn ? "Own transfer" : "Transfer" }, day);
  return isOwn ? credit(paid, { amount, account: draft.own, name: findAccount(bank, from)?.name ?? "", kind: "Own transfer" }, day) : paid;
}

function keepRecipient(bank: Bank, draft: TransferDraft, recipient: Recipient): Bank {
  const isSaved = bank.people.some(({ number }) => number === recipient.number);
  return draft.kind === "new" && draft.isKept && !isSaved ? { ...bank, people: [...bank.people, { ...recipient, id: `p${recipient.number}`, type: draft.type }] } : bank;
}
