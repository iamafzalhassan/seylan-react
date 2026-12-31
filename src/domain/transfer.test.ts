import { describe, expect, it } from "vitest";

import { balanceOf, makeBank, makeDraft, makeTransfer } from "@/test/makeBank";

import { checkTransfer, sendTransfer } from "./transfer";

const TODAY = "2026-12-31";
const TOMORROW = "2027-01-01";

const stranger = { bank: "NDB Bank", branch: "Galle", kind: "new", name: "New Person", number: "1002 0030-0997" } as const;

describe("checkTransfer", () => {
  it("accepts a complete draft", () => {
    expect(checkTransfer(makeBank(), makeDraft(), TODAY)).toEqual({});
  });

  it("names every missing detail at once", () => {
    const empty = makeDraft({ amount: "", person: "", purpose: "", theirRef: " " });
    expect(checkTransfer(makeBank(), empty, TODAY)).toEqual({ amount: ["Enter an amount."], person: ["Choose a beneficiary."], purpose: ["Choose a purpose."], theirRef: ["Enter a reference."] });
  });

  it("checks the details of someone new", () => {
    const draft = makeDraft({ ...stranger, branch: "", name: " ", number: "12345" });
    expect(checkTransfer(makeBank(), draft, TODAY)).toEqual({ branch: ["Enter the branch."], name: ["Enter the name on the account."], number: ["Enter {} to {} digits.", 6, 19] });
  });

  it("needs no branch for the bank’s own customers", () => {
    expect(checkTransfer(makeBank(), makeDraft({ ...stranger, bank: "Seylan Bank", branch: "" }), TODAY)).toEqual({});
  });

  it("needs no purpose or reference between my own accounts", () => {
    expect(checkTransfer(makeBank(), makeDraft({ kind: "own", own: "house", purpose: "", theirRef: "" }), TODAY)).toEqual({});
  });

  it("asks which of my accounts to use", () => {
    expect(checkTransfer(makeBank(), makeDraft({ kind: "own", own: "" }), TODAY).own).toEqual(["Choose an account."]);
  });

  it("refuses sending an account to itself", () => {
    expect(checkTransfer(makeBank(), makeDraft({ from: "salary", kind: "own", own: "salary" }), TODAY).own).toEqual(["Choose an account."]);
  });

  it.each(["minor", "fixed", "nobody"])("refuses paying from %s", (from) => {
    expect(checkTransfer(makeBank(), makeDraft({ from }), TODAY).from).toEqual(["Choose an account."]);
  });

  it("stops while everything is frozen", () => {
    const bank = makeBank();
    expect(checkTransfer({ ...bank, safety: { ...bank.safety, isFrozen: true } }, makeDraft(), TODAY).amount).toEqual(["Everything is frozen. Unfreeze it on the Safety page first."]);
  });

  it("stops at the balance", () => {
    expect(checkTransfer(makeBank(), makeDraft({ amount: "100,000.01" }), TODAY).amount).toEqual(["That’s more than the LKR {} in {}.", "100,000.00", "Salary savings"]);
  });

  it("allows a later transfer to pass today’s balance", () => {
    expect(checkTransfer(makeBank(), makeDraft({ amount: "100,000.01", date: TOMORROW, when: "later" }), TODAY)).toEqual({});
  });

  it("stops at the daily limit and says what is left", () => {
    const bank = makeBank({ transfers: [makeTransfer({ amount: 495000 })] });
    expect(checkTransfer(bank, makeDraft({ amount: "5,000.01" }), TODAY).amount).toEqual(["That would pass your daily limit. You can send LKR {} more today, or change it in Settings.", "5,000.00"]);
    expect(checkTransfer(bank, makeDraft({ amount: "5,000" }), TODAY)).toEqual({});
  });

  it("stops CEFTS at five million but allows SLIPS", () => {
    const large = { amount: "5,000,000.01", date: TOMORROW, when: "later" } as const;
    expect(checkTransfer(makeBank(), makeDraft({ ...large, speed: "CEFTS" }), TODAY).amount).toEqual(["CEFTS allows up to LKR {} per transfer. Choose SLIPS or send less.", "5,000,000"]);
    expect(checkTransfer(makeBank(), makeDraft({ ...large, speed: "SLIPS" }), TODAY)).toEqual({});
  });

  it.each(["", TODAY, "2026-12-30"])("needs a later date than %s", (date) => {
    expect(checkTransfer(makeBank(), makeDraft({ date, when: "later" }), TODAY).date).toEqual(["Choose a date from tomorrow onwards."]);
  });
});

describe("sendTransfer", () => {
  it("moves the money and records the transfer", () => {
    const { bank, transfer } = sendTransfer(makeBank(), makeDraft({ amount: "2,500.50", yourRef: "December" }), TODAY);
    expect(balanceOf(bank, "salary")).toBe(97499.5);
    expect(transfer).toEqual({ amount: 2500.5, bank: "Commercial Bank", branch: "Kandy", date: TODAY, from: "salary", number: "100200300401", purpose: "Rent", ref: "SEY-20601", theirRef: "January", to: "Kasun Silva", yourRef: "December", kind: "saved", status: "Sent" });
    expect(bank.transfers[0]).toBe(transfer);
    expect(bank.activity[0]).toMatchObject({ amount: -2500.5, kind: "Transfer", name: "Kasun Silva" });
  });

  it("gives every transfer its own reference", () => {
    const first = sendTransfer(makeBank(), makeDraft(), TODAY);
    expect(sendTransfer(first.bank, makeDraft(), TODAY).transfer.ref).toBe("SEY-20602");
  });

  it("moves money between my accounts without losing any", () => {
    const { bank, transfer } = sendTransfer(makeBank(), makeDraft({ amount: "1,000", kind: "own", own: "minor" }), TODAY);
    expect([balanceOf(bank, "salary"), balanceOf(bank, "minor")]).toEqual([99000, 6000]);
    expect(bank.activity.map(({ amount }) => amount)).toEqual([1000, -1000]);
    expect(transfer).toMatchObject({ purpose: "", theirRef: "", kind: "own" });
  });

  it("schedules a later transfer without moving money", () => {
    const { bank, transfer } = sendTransfer(makeBank(), makeDraft({ date: TOMORROW, when: "later" }), TODAY);
    expect(balanceOf(bank, "salary")).toBe(100000);
    expect(bank.activity).toEqual([]);
    expect(transfer).toMatchObject({ date: TOMORROW, status: "Scheduled" });
  });

  it("saves someone new only when asked, and only once", () => {
    const draft = makeDraft({ ...stranger, isKept: true });
    const first = sendTransfer(makeBank(), draft, TODAY);
    expect(first.bank.people.at(-1)).toMatchObject({ bank: "NDB Bank", branch: "Galle", name: "New Person", number: "100200300997", type: "account" });
    expect(sendTransfer(first.bank, draft, TODAY).bank.people).toHaveLength(2);
    expect(sendTransfer(makeBank(), makeDraft(stranger), TODAY).bank.people).toHaveLength(1);
  });

  it("refuses a draft that fails the checks", () => {
    expect(() => sendTransfer(makeBank(), makeDraft({ amount: "900,000" }), TODAY)).toThrow("Transfer refused: amount");
  });
});
