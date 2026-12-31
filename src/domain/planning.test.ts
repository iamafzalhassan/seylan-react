import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { answerFor, forecastOf, nextPayday, sortSalary, splitOf } from "./planning";

const TODAY = "2026-12-31";

const SALARY = { amount: 200000, account: "salary", date: "2026-12-28", name: "Monthly salary", kind: "Salary" } as const;

const bank = makeBank({ activity: [SALARY] });

describe("the bill forecast", () => {
  it("ends on the next payday", () => {
    expect(nextPayday(bank, TODAY)).toBe("2027-01-28");
    expect(nextPayday(bank, "2027-01-28")).toBe("2027-02-28");
  });

  it("subtracts everything due before payday, in order", () => {
    const { end, items, left, start } = forecastOf({ ...bank, pocket: { ...bank.pocket, isOn: false } }, TODAY);
    expect(start).toBe(150000);
    expect(end).toBe("2027-01-28");
    expect(items.map(({ left: after, name }) => [name, after])).toEqual([["Home electricity", 142360], ["Home water", 140380], ["Visa Gold payment", 125380]]);
    expect(left).toBe(125380);
  });

  it("counts every pocket money day", () => {
    const { items } = forecastOf(bank, TODAY);
    expect(items.filter(({ name }) => name === "Pocket money").map(({ date }) => date)).toEqual(["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"]);
  });
});

describe("the payday sorter", () => {
  it("splits the salary", () => {
    expect(splitOf(bank, 30, 20)).toEqual({ bills: 60000, rest: 100000, saving: 40000 });
  });

  it("only remembers the split unless asked to sort now", () => {
    const saved = sortSalary(bank, { isNow: false, bills: 30, saving: 20, goal: "trip" }, TODAY);
    expect(saved.sorter).toEqual({ bills: 30, saving: 20, goal: "trip" });
    expect(balanceOf(saved, "salary")).toBe(100000);
    const sorted = sortSalary(bank, { isNow: true, bills: 30, saving: 20, goal: "trip" }, TODAY);
    expect(balanceOf(sorted, "salary")).toBe(0);
    expect(balanceOf(sorted, "house")).toBe(110000);
    expect(sorted.goals[0]?.saved).toBe(41000);
  });
});

describe("ask your bank", () => {
  it.each([["When is my next bill due?", "bill"], ["how much do i have", "balance"], ["මගේ ශේෂය", "balance"], ["what do i owe on my credit card", "card"], ["tell me a joke", null]])("matches %s", (question, topic) => {
    expect(answerFor(question)).toBe(topic);
  });
});
