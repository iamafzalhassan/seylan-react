import { type Bank, findAccount, type RecipientKind, type RecipientType } from "./bank";
import { digitsOf } from "./money";

export const HOME_BANK = "Seylan Bank";

export const BANKS = [HOME_BANK, "Bank of Ceylon", "Commercial Bank", "Hatton National Bank", "NDB Bank", "People’s Bank", "Sampath Bank"] as const;
export const PURPOSES = ["Personal use", "Family support", "Rent", "Education", "Medical", "Goods and services"] as const;

type Speed = "CEFTS" | "SLIPS";

type Timing = "later" | "now";

export interface Recipient {
  readonly bank: string;
  readonly branch: string;
  readonly name: string;
  readonly number: string;
}

export interface TransferDraft {
  readonly isKept: boolean;

  readonly amount: string;
  readonly bank: string;
  readonly branch: string;
  readonly date: string;
  readonly from: string;
  readonly name: string;
  readonly number: string;
  readonly own: string;
  readonly person: string;
  readonly purpose: string;
  readonly theirRef: string;
  readonly yourRef: string;

  readonly kind: RecipientKind;

  readonly speed: Speed;

  readonly type: RecipientType;

  readonly when: Timing;
}

export const createDraft = (person = ""): TransferDraft => ({ isKept: false, amount: "", bank: HOME_BANK, branch: "", date: "", from: "salary", name: "", number: "", own: "", person, purpose: "", theirRef: "", yourRef: "", kind: "saved", speed: "CEFTS", type: "account", when: "now" });

export function isToOtherBank(bank: Bank, draft: TransferDraft): boolean {
  const recipient = recipientOf(bank, draft);
  return draft.kind !== "own" && recipient !== null && recipient.bank !== HOME_BANK;
}

export function recipientOf(bank: Bank, draft: TransferDraft): Recipient | null {
  switch (draft.kind) {
    case "new":
      return draft.name || draft.number ? { bank: draft.bank, branch: draft.bank === HOME_BANK ? "" : draft.branch.trim(), name: draft.name.trim(), number: digitsOf(draft.number) } : null;
    case "own": {
      const account = findAccount(bank, draft.own);
      return account ? { bank: HOME_BANK, branch: "", name: account.name, number: account.number } : null;
    }
    case "saved":
      return bank.people.find((person) => person.id === draft.person) ?? null;
  }
}
