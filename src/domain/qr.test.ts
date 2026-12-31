import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { cancelCode, createCode, createSplit, markPaid, payShop, shareOf } from "./qr";

const TODAY = "2026-12-31";

describe("QR and cash", () => {
  it("pays a shop from an account at another bank", () => {
    const bank = payShop(makeBank(), { amount: 1850, account: "linked", name: "Kottu House" }, TODAY);
    expect(balanceOf(bank, "linked")).toBe(3150);
    expect(bank.shopPayments[0]).toEqual({ amount: 1850, date: TODAY, from: "linked", name: "Kottu House", ref: "QR-20601" });
  });

  it("returns the money when a cash code is cancelled, but only once", () => {
    const ready = createCode(makeBank(), { amount: 5000, account: "salary", code: "123456", person: "You" }, TODAY);
    expect(balanceOf(ready, "salary")).toBe(95000);
    const cancelled = cancelCode(ready, "ATM-20601", TODAY);
    expect(balanceOf(cancelled, "salary")).toBe(100000);
    expect(cancelCode(cancelled, "ATM-20601", TODAY)).toBe(cancelled);
  });

  it("rounds each share down so nobody pays too much", () => {
    expect(shareOf(100, 2)).toBe(33.33);
    const bank = createSplit(makeBank(), { total: 100, name: "Lunch", people: ["Kasun Silva", "Kasun Silva"] }, TODAY);
    const id = bank.splits[0]?.id ?? "";
    expect(markPaid(bank, id, 1).splits[0]?.shares).toEqual([{ isPaid: false, amount: 33.33, name: "Kasun Silva" }, { isPaid: true, amount: 33.33, name: "Kasun Silva" }]);
  });
});
