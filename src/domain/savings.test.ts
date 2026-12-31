import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { closeGoal, createGoal, createPot, leavePot, monthlyNeed, moveGoalMoney, movePotMoney, payTask, sendPocketMoney } from "./savings";

const TODAY = "2026-12-31";

describe("goals", () => {
  it("moves money in and out, and never takes out more than was saved", () => {
    const added = moveGoalMoney(makeBank(), { amount: 500, account: "salary", id: "trip", way: "in" }, TODAY);
    expect(added.goals[0]?.saved).toBe(1500);
    expect(balanceOf(added, "salary")).toBe(99500);
    const taken = moveGoalMoney(added, { amount: 1500, account: "house", id: "trip", way: "out" }, TODAY);
    expect(balanceOf(taken, "house")).toBe(51500);
    expect(() => moveGoalMoney(taken, { amount: 1, account: "house", id: "trip", way: "out" }, TODAY)).toThrow("Not enough saved");
  });

  it("returns the money when a goal closes and points round-ups at another goal", () => {
    const created = createGoal(makeBank(), { target: 9000, by: "2027-06-01", name: "Wedding" });
    const bank = closeGoal(created, "trip", TODAY);
    expect(balanceOf(bank, "salary")).toBe(101000);
    expect(bank.roundUps.goal).toBe(created.goals[1]?.id);
  });

  it("points round-ups at a new goal when every other goal is closed", () => {
    const bank = createGoal(closeGoal(makeBank(), "trip", TODAY), { target: 9000, by: "2027-06-01", name: "Wedding" });
    expect(bank.roundUps.goal).toBe(bank.goals[0]?.id);
  });

  it("works out how much to save each month", () => {
    expect(monthlyNeed({ saved: 1000, target: 5000, by: "2027-04-10", id: "trip", name: "Trip", mesh: "ember" }, TODAY)).toBe(1000);
    expect(monthlyNeed({ saved: 1000, target: 5000, by: "2026-01-01", id: "trip", name: "Trip", mesh: "ember" }, TODAY)).toBe(4000);
  });
});

describe("pocket money", () => {
  it("goes to the children’s account", () => {
    const bank = sendPocketMoney(makeBank(), TODAY);
    expect(balanceOf(bank, "minor")).toBe(6000);
    expect(balanceOf(bank, "salary")).toBe(99000);
  });

  it("pays a task once", () => {
    const bank = payTask(makeBank(), "k1", TODAY);
    expect(balanceOf(bank, "minor")).toBe(5200);
    expect(bank.tasks).toEqual([]);
    expect(() => payTask(bank, "k1", TODAY)).toThrow("No task k1");
  });
});

describe("shared pots", () => {
  it("gives back only your own share", () => {
    const created = createPot(makeBank(), { target: 90000, name: "Ella", people: ["Kasun Silva"] });
    const id = created.pots[0]?.id ?? "";
    const added = movePotMoney(created, { amount: 700, account: "salary", id, way: "in" }, TODAY);
    expect(added.pots[0]?.shares).toEqual([{ amount: 700, name: "You" }, { amount: 0, name: "Kasun Silva" }]);
    expect(() => movePotMoney(added, { amount: 701, account: "salary", id, way: "out" }, TODAY)).toThrow("Not enough saved");
    const left = leavePot(added, id, TODAY);
    expect(balanceOf(left, "salary")).toBe(100000);
    expect(left.pots).toEqual([]);
  });
});
