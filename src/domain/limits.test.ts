import { describe, expect, it } from "vitest";

import { makeBank, makeTransfer } from "@/test/makeBank";

import { billProblem, leftToSend, paymentProblem } from "./limits";

const TODAY = "2026-12-31";

describe("leftToSend", () => {
  it("counts only money sent to other people today", () => {
    const transfers = [makeTransfer({ amount: 1000 }), makeTransfer({ amount: 2000, kind: "own" }), makeTransfer({ amount: 4000, status: "Scheduled" }), makeTransfer({ amount: 8000, date: "2026-12-30" })];
    expect(leftToSend(makeBank({ transfers }), TODAY)).toBe(499000);
  });

  it("never goes below zero", () => {
    expect(leftToSend(makeBank({ transfers: [makeTransfer({ amount: 600000 })] }), TODAY)).toBe(0);
  });
});

describe("billProblem", () => {
  const paid = { amount: 199000, date: TODAY, from: "salary", name: "Water", ref: "PAY-1", group: "Bill", status: "Paid" } as const;

  it("allows a payment that reaches the limit exactly", () => {
    expect(billProblem(makeBank({ payments: [paid] }), 1000, TODAY)).toBeNull();
  });

  it("stops a payment that passes the limit", () => {
    expect(billProblem(makeBank({ payments: [paid] }), 1000.01, TODAY)).not.toBeNull();
  });

  it("does not count giving", () => {
    expect(billProblem(makeBank({ payments: [{ ...paid, group: "Giving" }] }), 200000, TODAY)).toBeNull();
  });
});

describe("paymentProblem", () => {
  it("stops every payment while everything is frozen", () => {
    const bank = makeBank();
    expect(paymentProblem({ ...bank, safety: { ...bank.safety, isFrozen: true } }, "salary", 1)).toEqual(["Everything is frozen. Unfreeze it on the Safety page first."]);
  });

  it("explains when the account is short", () => {
    expect(paymentProblem(makeBank(), "house", 50000.01)).toEqual(["That’s more than the LKR {} in {}.", "50,000.00", "Household savings"]);
  });

  it("allows spending the whole balance", () => {
    expect(paymentProblem(makeBank(), "house", 50000)).toBeNull();
  });
});
