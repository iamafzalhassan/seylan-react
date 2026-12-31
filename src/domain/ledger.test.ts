import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { credit, debit, lockMoney, releaseLock, requestUnlock } from "./ledger";

const TODAY = "2026-12-31";

describe("debit", () => {
  it("takes the amount from the account and records it", () => {
    const bank = debit(makeBank(), { amount: 1500.1, account: "salary", kind: "Transfer", name: "Kasun Silva" }, TODAY);
    expect(balanceOf(bank, "salary")).toBe(98499.9);
    expect(bank.activity[0]).toEqual({ amount: -1500.1, account: "salary", date: TODAY, kind: "Transfer", name: "Kasun Silva" });
  });

  it("never changes the bank it was given", () => {
    const before = makeBank();
    const copy = structuredClone(before);
    debit(before, { amount: 10, account: "salary", kind: "Cash", name: "ATM" }, TODAY);
    expect(before).toEqual(copy);
  });

  it("keeps cents exact over many small payments", () => {
    const bank = Array.from({ length: 10 }).reduce<ReturnType<typeof makeBank>>((current) => debit(current, { amount: 0.1, account: "salary", kind: "Cash", name: "ATM" }, TODAY), makeBank());
    expect(balanceOf(bank, "salary")).toBe(99999);
  });

  it("refuses an account that does not exist", () => {
    expect(() => debit(makeBank(), { amount: 10, account: "nobody", kind: "Cash", name: "ATM" }, TODAY)).toThrow("No account nobody");
  });

  it("leaves no activity for an account at another bank", () => {
    const bank = debit(makeBank(), { amount: 250, account: "linked", kind: "QR payment", name: "Corner Grocery" }, TODAY);
    expect(balanceOf(bank, "linked")).toBe(4750);
    expect(bank.activity).toEqual([]);
  });
});

describe("round-ups", () => {
  const saving = makeBank({ roundUps: { isOn: true, to: 100, total: 5, goal: "trip", items: [] } });

  it.each(["Bill payment", "QR payment"] as const)("moves the spare change from a %s into the goal", (kind) => {
    const bank = debit(saving, { amount: 8420.5, account: "salary", kind, name: "Electricity" }, TODAY);
    expect(balanceOf(bank, "salary")).toBe(91500);
    expect(bank.goals[0]?.saved).toBe(1079.5);
    expect(bank.roundUps.total).toBe(84.5);
    expect(bank.roundUps.items[0]).toEqual({ amount: 79.5, date: TODAY, name: "Electricity" });
    expect(bank.activity.map(({ amount, name }) => [name, amount])).toEqual([["Round-up", -79.5], ["Electricity", -8420.5]]);
  });

  it("skips transfers", () => {
    expect(balanceOf(debit(saving, { amount: 8420.5, account: "salary", kind: "Transfer", name: "Kasun" }, TODAY), "salary")).toBe(91579.5);
  });

  it("skips an amount that is already round", () => {
    expect(debit(saving, { amount: 8400, account: "salary", kind: "Bill payment", name: "Water" }, TODAY).roundUps.items).toEqual([]);
  });

  it("never takes an account below zero", () => {
    const almostEmpty = debit(saving, { amount: 99950, account: "salary", kind: "Transfer", name: "Kasun" }, TODAY);
    expect(balanceOf(debit(almostEmpty, { amount: 10, account: "salary", kind: "Bill payment", name: "Water" }, TODAY), "salary")).toBe(40);
  });
});

describe("credit", () => {
  it("adds the amount and records it", () => {
    const bank = credit(makeBank(), { amount: 0.2, account: "house", kind: "Interest", name: "Interest" }, TODAY);
    expect(balanceOf(bank, "house")).toBe(50000.2);
    expect(bank.activity[0]?.amount).toBe(0.2);
  });
});

describe("money lock", () => {
  const locked = lockMoney(makeBank(), { amount: 40000, account: "house" }, TODAY);

  it("moves locked money out of the balance", () => {
    expect(balanceOf(locked, "house")).toBe(10000);
    expect(locked.locks).toEqual([{ amount: 40000, account: "house", date: TODAY, id: "h601", status: "Locked" }]);
  });

  it("gives every lock its own id", () => {
    const bank = lockMoney(releaseLock(requestUnlock(lockMoney(locked, { amount: 10, account: "house" }, TODAY), "h601"), "h601", TODAY), { amount: 20, account: "house" }, TODAY);
    expect(new Set(bank.locks.map(({ id }) => id)).size).toBe(2);
  });

  it("keeps the money locked until a branch visit", () => {
    const asked = requestUnlock(locked, "h601");
    expect(asked.locks[0]?.status).toBe("Visit a branch");
    expect(balanceOf(asked, "house")).toBe(10000);
    expect(releaseLock(locked, "h601", TODAY)).toBe(locked);
  });

  it("returns the money after the visit", () => {
    const released = releaseLock(requestUnlock(locked, "h601"), "h601", TODAY);
    expect(balanceOf(released, "house")).toBe(50000);
    expect(released.locks).toEqual([]);
  });
});
