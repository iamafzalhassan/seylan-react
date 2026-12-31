import type { Bank } from "./bank";
import { type Recipient, recipientOf, type TransferDraft } from "./draft";
import { toNumber } from "./money";

const DEMO_RESULTS: Readonly<Record<string, NameMatch>> = { 8: "close", 9: "none" };

type NameMatch = "close" | "match" | "none";

export type SafetyCheck = "code" | "scam" | "trusted";

export function requiredChecks(bank: Bank, draft: TransferDraft): readonly SafetyCheck[] {
  const recipient = recipientOf(bank, draft);
  const amount = toNumber(draft.amount);
  const { trusted } = bank.safety;
  if (draft.kind === "own" || !recipient) return [];
  return [...isRisky(bank, recipient, amount) ? ["scam" as const] : [], "code", ...trusted && amount >= trusted.from ? ["trusted" as const] : []];
}

export function isRisky(bank: Bank, recipient: Recipient, amount: number): boolean {
  const { checksNames, checksScams, scamFrom } = bank.safety;
  const isPaidBefore = bank.transfers.some(({ number, status }) => number === recipient.number && status === "Sent");
  const isSaved = bank.people.some(({ number }) => number === recipient.number);
  return checksScams && !isPaidBefore && amount >= scamFrom || checksNames && !isSaved && compareName(bank, recipient) === "none";
}

export function compareName(bank: Bank, { name, number }: Recipient): NameMatch {
  const saved = bank.people.find((person) => person.number === number);
  if (!saved) return DEMO_RESULTS[number.slice(-1)] ?? "match";
  const typedWords = wordsOf(name);
  const savedWords = wordsOf(saved.name);
  if (typedWords.join(" ") === savedWords.join(" ")) return "match";
  return typedWords.some((word) => savedWords.includes(word)) ? "close" : "none";
}

const wordsOf = (name: string): readonly string[] => name.trim().toLowerCase().split(/\s+/);
