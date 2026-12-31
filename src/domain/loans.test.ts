import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { loanProblem, monthlyPayment, payLoan, topUpLoan } from "./loans";

const TODAY = "2026-12-31";

describe("loans", () => {
  it("pays part of a gold loan", () => {
    const bank = payLoan(makeBank(), { amount: 24000, account: "salary", id: "g1" }, TODAY);
    expect(balanceOf(bank, "salary")).toBe(76000);
    expect(bank.loans[0]?.left).toBe(100000);
    expect(bank.loanEvents[0]).toMatchObject({ amount: 24000, name: "Gold loan GL 4401", ref: "LN-20601", type: "Part payment" });
  });

  it("borrows more against the same items", () => {
    const bank = topUpLoan(makeBank(), { amount: 10000, account: "house", id: "g1" }, TODAY);
    expect(balanceOf(bank, "house")).toBe(60000);
    expect(bank.loans[0]).toMatchObject({ extra: 50000, left: 134000, total: 190000 });
  });

  it("explains why it cannot go ahead", () => {
    expect(loanProblem(makeBank(), { amount: 124001, account: "salary", id: "g1" }, "pay")).toEqual(["You only owe LKR {}.", "124,000.00"]);
    expect(loanProblem(makeBank(), { amount: 60001, account: "salary", id: "g1" }, "top")).toEqual(["You can borrow up to LKR {} more.", "60,000.00"]);
  });

  it("works out a monthly payment, also without interest", () => {
    expect(monthlyPayment(100000, 12, 12)).toBeCloseTo(8884.88, 2);
    expect(monthlyPayment(1200, 0, 12)).toBe(100);
  });
});
