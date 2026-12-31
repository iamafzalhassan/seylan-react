import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { give, payBill, payBiller, payBillers, payEtf, removeBiller, saveBiller, saveEtfDraft } from "./bills";

const TODAY = "2026-12-31";

const FROZEN_SAFETY = { ...makeBank().safety, isFrozen: true };

describe("paying bills", () => {
  it("takes the money and records the payment with a reference", () => {
    const bank = payBill(makeBank(), { amount: 2500, account: "house", name: "Traffic fine", group: "Government" }, TODAY);
    expect(balanceOf(bank, "house")).toBe(47500);
    expect(bank.payments[0]).toEqual({ amount: 2500, date: TODAY, from: "house", name: "Traffic fine", ref: "PAY-20601", group: "Government", status: "Paid" });
  });

  it("refuses to pass the daily bill limit", () => {
    const settings = { ...makeBank().settings, billLimit: 2000 };
    expect(() => payBill(makeBank({ settings }), { amount: 2500, account: "house", name: "Fine", group: "Bill" }, TODAY)).toThrow("bill limit");
  });

  it("refuses while everything is frozen", () => {
    expect(() => payBill(makeBank({ safety: FROZEN_SAFETY }), { amount: 10, account: "house", name: "Fine", group: "Bill" }, TODAY)).toThrow("Payment refused");
  });

  it("lowers what a biller is owed, but never below zero", () => {
    expect(payBiller(makeBank(), { amount: 7000, account: "house", id: "b1" }, TODAY).billers[0]?.due).toBe(640);
    expect(payBiller(makeBank(), { amount: 9000, account: "house", id: "b1" }, TODAY).billers[0]?.due).toBe(0);
  });

  it("pays several bills in one go", () => {
    const bank = payBillers(makeBank(), ["b1", "b2"], "house", TODAY);
    expect(balanceOf(bank, "house")).toBe(40380);
    expect(bank.billers.map(({ due }) => due)).toEqual([0, 0]);
    expect(bank.payments.map(({ ref }) => ref)).toEqual(["PAY-20602", "PAY-20601"]);
  });

  it("skips a round-up that a later bill needs", () => {
    const { accounts, roundUps } = makeBank();
    const bank = payBillers(makeBank({ accounts: accounts.map((account) => account.id === "house" ? { ...account, balance: 9650 } : account), roundUps: { ...roundUps, isOn: true } }), ["b1", "b2"], "house", TODAY);
    expect(bank.billers.map(({ due }) => due)).toEqual([0, 0]);
    expect(balanceOf(bank, "house")).toBe(10);
    expect(bank.roundUps.items.map(({ amount }) => amount)).toEqual([20]);
  });
});

describe("saved billers", () => {
  const biller = { category: "Water", company: "Hutch", nick: "Mum", number: "0770000123" };

  it("adds, changes and removes one", () => {
    const added = saveBiller(makeBank(), biller);
    expect(added.billers.at(-1)).toMatchObject({ ...biller, due: 0, dueDate: "" });
    const id = added.billers.at(-1)?.id ?? "";
    const changed = saveBiller(added, { ...biller, nick: "Dad" }, id);
    expect(changed.billers).toHaveLength(3);
    expect(changed.billers.at(-1)?.nick).toBe("Dad");
    expect(removeBiller(changed, id).billers).toHaveLength(2);
  });
});

describe("ETF", () => {
  it("records the payment and clears the draft it came from", () => {
    const drafted = saveEtfDraft(makeBank(), { earnings: "420,000.00", month: "2026-11", staff: "6" });
    const draft = drafted.etf.drafts[0]?.id;
    const bank = payEtf(drafted, { amount: 12600, account: "salary", month: "2026-11", staff: "6", type: "Contribution", draft }, TODAY);
    expect(bank.etf.drafts).toEqual([]);
    expect(bank.etf.history[0]).toEqual({ amount: 12600, staff: 6, month: "2026-11", ref: "PAY-20602", status: "Paid", type: "Contribution" });
    expect(bank.payments[0]?.group).toBe("ETF");
  });
});

describe("giving", () => {
  it("does not count towards the bill limit and can repeat every month", () => {
    const settings = { ...makeBank().settings, billLimit: 10 };
    const bank = give(makeBank({ settings }), { isMonthly: true, amount: 500, account: "salary", name: "Flood relief fund" }, TODAY);
    expect(balanceOf(bank, "salary")).toBe(99500);
    expect(bank.activity[0]?.kind).toBe("Donation");
    expect(bank.orders[0]).toMatchObject({ amount: 500, every: "Monthly", next: "2027-01-30", status: "Active" });
  });
});
