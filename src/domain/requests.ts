import type { Bank } from "./bank";
import { countUp, lastRef } from "./refs";

interface RequestInput {
  readonly detail: string;
  readonly type: string;
}

export function addRequest(bank: Bank, { detail, type }: RequestInput, day: string): Bank {
  const next = countUp(bank);
  return { ...next, requests: [{ date: day, detail, ref: lastRef(next, "REQ"), type, status: "In review" }, ...next.requests] };
}
