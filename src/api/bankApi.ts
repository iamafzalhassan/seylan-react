import { type Bank, bankSchema, type Transfer } from "@/domain/bank";
import { today } from "@/domain/day";
import type { TransferDraft } from "@/domain/draft";
import { sendTransfer } from "@/domain/transfer";
import { readStored, removeStored, writeStored } from "@/lib/storage";

import { createSeed } from "./seed";

const DEFAULT_LATENCY = 700;

export const STORE_KEY = "seylan-react-2";

export type Change = (bank: Bank, day: string) => Bank;

export interface BankApi {
  readonly changeNow: (change: Change) => Bank;
  readonly confirmCheck: () => Promise<void>;
  readonly getBank: () => Promise<Bank>;
  readonly sendTransfer: (draft: TransferDraft) => Promise<TransferResult>;
  readonly signOut: () => void;
  readonly submitChange: (change: Change) => Promise<Bank>;
}

interface TransferResult {
  readonly bank: Bank;

  readonly transfer: Transfer;
}

interface BankApiOptions {
  readonly latency?: number;

  readonly getToday?: () => string;
}

export function createBankApi({ latency = DEFAULT_LATENCY, getToday = today }: BankApiOptions = {}): BankApi {
  let latest: Bank | null = null;

  const load = (): Bank => latest ??= parseBank(readStored(() => sessionStorage, STORE_KEY)) ?? createSeed(getToday());

  const wait = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, latency));

  const save = (bank: Bank): Bank => {
    latest = bank;
    writeStored(() => sessionStorage, STORE_KEY, JSON.stringify(bank));
    return bank;
  };

  const changeNow = (change: Change): Bank => save(change(load(), getToday()));

  const submitChange = async (change: Change): Promise<Bank> => {
    await wait();
    return changeNow(change);
  };

  const submitTransfer = async (draft: TransferDraft): Promise<TransferResult> => {
    await wait();
    const result = sendTransfer(load(), draft, getToday());
    save(result.bank);
    return result;
  };

  const signOut = (): void => {
    latest = null;
    removeStored(() => sessionStorage, STORE_KEY);
  };

  return { changeNow, confirmCheck: wait, getBank: () => Promise.resolve(load()), sendTransfer: submitTransfer, signOut, submitChange };
}

function parseBank(stored: string | null): Bank | null {
  if (!stored) return null;
  try {
    return bankSchema.parse(JSON.parse(stored));
  } catch {
    return null;
  }
}
