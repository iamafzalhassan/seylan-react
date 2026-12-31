import { describe, expect, it } from "vitest";

import { makeBank, makeDraft, makeTransfer } from "@/test/makeBank";

import { compareName, isRisky, requiredChecks } from "./safety";

const kasun = { bank: "Commercial Bank", branch: "Kandy", name: "Kasun Silva", number: "100200300401" };
const stranger = { bank: "Seylan Bank", branch: "", name: "New Person", number: "100200300999" };

describe("compareName", () => {
  it.each([["kasun  SILVA ", "match"], ["Kasun Perera", "close"], ["Someone Else", "none"]] as const)("compares %s with a saved account", (name, result) => {
    expect(compareName(makeBank(), { ...kasun, name })).toBe(result);
  });

  it.each([["100200300997", "match"], ["100200300998", "close"], ["100200300999", "none"]] as const)("uses the demo result for the unknown account %s", (number, result) => {
    expect(compareName(makeBank(), { ...stranger, number })).toBe(result);
  });
});

describe("isRisky", () => {
  it("flags a large first payment", () => {
    expect(isRisky(makeBank(), kasun, 25000)).toBe(true);
    expect(isRisky(makeBank(), kasun, 24999.99)).toBe(false);
  });

  it("trusts someone paid before", () => {
    expect(isRisky(makeBank({ transfers: [makeTransfer({ number: kasun.number })] }), kasun, 90000)).toBe(false);
  });

  it("flags a wrong name at any amount", () => {
    expect(isRisky(makeBank(), stranger, 1)).toBe(true);
  });
});

describe("requiredChecks", () => {
  const bank = makeBank();
  const guarded = { ...bank, safety: { ...bank.safety, trusted: { from: 50000, name: "Amaya Fernando" } } };

  it("asks for nothing between my own accounts", () => {
    expect(requiredChecks(guarded, makeDraft({ amount: "90,000", kind: "own", own: "house" }))).toEqual([]);
  });

  it("asks for a code on every other transfer", () => {
    expect(requiredChecks(guarded, makeDraft({ amount: "100" }))).toEqual(["code"]);
  });

  it("asks for all three checks, in order, on a large first payment", () => {
    expect(requiredChecks(guarded, makeDraft({ amount: "50,000" }))).toEqual(["scam", "code", "trusted"]);
  });
});
