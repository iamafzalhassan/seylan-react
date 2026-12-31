import { describe, expect, it } from "vitest";

import { makeBank, makeTransfer } from "@/test/makeBank";

import { bestMonth, moneyByMonth, moneyGroups, rankTotals, shareOfTotal } from "./insights";

const DAY = "2026-12-31";

const bank = makeBank({ activity: [{ amount: 200000, account: "salary", date: "2026-12-28", name: "Monthly salary", kind: "Salary" }, { amount: -9000, account: "salary", date: "2026-12-20", name: "Kasun Silva", kind: "Transfer" }, { amount: -1000, account: "house", date: "2026-12-19", name: "Dialog reload", kind: "Bill payment" }, { amount: -500, account: "house", date: "2026-12-18", name: "Trip goal", kind: "Own transfer" }, { amount: -700, account: "house", date: "2026-10-01", name: "Old bill", kind: "Bill payment" }], transfers: [makeTransfer()] });

describe("moneyGroups", () => {
  it("adds up the last 30 days by kind, without moves between your own accounts", () => {
    expect(moneyGroups(bank, DAY, "out", 5)).toEqual([{ amount: 9000, name: "Transfers" }, { amount: 1000, name: "Bills and reloads" }]);
    expect(moneyGroups(bank, DAY, "in", 3)).toEqual([{ amount: 200000, name: "Salary" }]);
  });

  it("puts the smallest kinds together when there are too many", () => {
    expect(moneyGroups(bank, DAY, "out", 1)).toEqual([{ amount: 10000, name: "Other" }]);
  });
});

describe("moneyByMonth", () => {
  it("ends with this month, worked out from the statement", () => {
    const months = moneyByMonth(bank, DAY);
    expect(months).toHaveLength(12);
    expect([months[0]?.month, months.at(-1)]).toEqual(["2026-01", { spent: 10000, received: 200000, month: "2026-12" }]);
  });

  it("finds the month that kept the most", () => {
    expect(bestMonth(moneyByMonth(bank, DAY))).toBe("2026-12");
  });
});

describe("rankTotals", () => {
  it("adds up amounts by name, largest first", () => {
    expect(rankTotals([{ amount: 5, name: "Food" }, { amount: 9, name: "Fuel" }, { amount: 6, name: "Food" }])).toEqual([{ amount: 11, name: "Food" }, { amount: 9, name: "Fuel" }]);
  });
});

describe("shareOfTotal", () => {
  it("is a whole percentage, and never fails on nothing", () => {
    expect([shareOfTotal(1, 3), shareOfTotal(5, 0)]).toEqual([33, 0]);
  });
});
