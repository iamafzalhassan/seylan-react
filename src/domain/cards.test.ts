import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { blockCard, chargeProblem, chargeVirtual, payCard, planCost, redeemReward, splittable, startPlan, takeAdvance, toggleSubscription } from "./cards";

const TODAY = "2026-12-31";

const purchase = (changes = {}) => ({ isBilled: false, isSplit: false, amount: 12000, category: "Groceries", date: TODAY, id: "c1", name: "Supermarket", ...changes });

describe("the card bill", () => {
  it("goes down with a payment and frees the limit", () => {
    const bank = payCard(makeBank(), { amount: 5000, account: "salary" }, TODAY);
    expect(balanceOf(bank, "salary")).toBe(95000);
    expect(bank.card).toMatchObject({ available: 85000, minimum: 0, owed: 10000 });
  });

  it("refuses more than the card owes in total", () => {
    expect(() => payCard(makeBank(), { amount: 20001, account: "salary" }, TODAY)).toThrow("Card payment refused");
  });
});

describe("instalments", () => {
  it("offers only large purchases that are not billed, split or cash", () => {
    const cardPayments = [purchase(), purchase({ id: "c2", isBilled: true }), purchase({ id: "c3", isSplit: true }), purchase({ amount: 4999, id: "c4" }), purchase({ category: "Cash", id: "c5" })];
    expect(splittable(makeBank({ cardPayments })).map(({ id }) => id)).toEqual(["c1"]);
  });

  it("adds the fee and spreads the total", () => {
    expect(planCost(12000, 6)).toEqual({ each: 2080, fee: 480, total: 12480 });
  });

  it("starts a plan and marks the purchase", () => {
    const bank = startPlan(makeBank({ cardPayments: [purchase()] }), { months: 6, id: "c1" });
    expect(bank.cardPayments[0]?.isSplit).toBe(true);
    expect(bank.plans[0]).toMatchObject({ each: 2080, months: 6, paid: 0, name: "Supermarket", ref: "PLN-20601" });
  });
});

describe("rewards", () => {
  it("takes money off the bill", () => {
    const bank = redeemReward(makeBank(), "bill1", TODAY);
    expect(bank.points).toBe(2000);
    expect(bank.card).toMatchObject({ available: 81000, owed: 14000 });
  });

  it("refuses without enough points", () => {
    expect(() => redeemReward(makeBank(), "phone", TODAY)).toThrow("Reward refused");
  });
});

describe("virtual cards", () => {
  it("can be used only once when it is single use", () => {
    const bank = chargeVirtual(makeBank(), "v1", 1500, TODAY);
    expect(bank.virtualCards[0]).toMatchObject({ isUsed: true, spent: 1500 });
    expect(bank.card.available).toBe(78500);
    expect(bank.cardPayments[0]).toMatchObject({ amount: 1500, name: "Free trial" });
    expect(() => chargeVirtual(bank, "v1", 1, TODAY)).toThrow("Card payment refused");
  });

  it.each([["Unfreeze your card first.", { isFrozen: true }], ["Turn on online payments in Card controls first.", { allowsOnline: false }], ["Your limit for one payment is LKR {}.", { mostPerPayment: 1000 }], ["This card can spend up to LKR {}.", { available: 500 }]])("explains: %s", (problem, changes) => {
    const bank = makeBank({ card: { ...makeBank().card, ...changes } });
    expect(chargeProblem(bank, "v1", 1500)?.[0]).toBe(problem);
  });
});

describe("the rest of the card", () => {
  it("moves a cash advance into an account", () => {
    const bank = takeAdvance(makeBank(), { amount: 10000, account: "house" }, TODAY);
    expect(balanceOf(bank, "house")).toBe(60000);
    expect(bank.card).toMatchObject({ available: 70000, cashLimit: 20000 });
    expect(() => takeAdvance(makeBank(), { amount: 30001, account: "house" }, TODAY)).toThrow("Cash advance refused");
  });

  it("blocks for good and asks for a new card", () => {
    const bank = blockCard(makeBank(), { address: "My branch", reason: "Lost" }, TODAY);
    expect(bank.card).toMatchObject({ isBlocked: true, isFrozen: false });
    expect(bank.requests[0]).toMatchObject({ detail: "Lost, send to my branch", type: "Replacement card" });
  });

  it("stops and allows a subscription", () => {
    const subscriptions = [{ isOn: true, amount: 100, idleDays: 1, id: "u1", name: "Music app", next: TODAY }];
    const stopped = toggleSubscription(makeBank({ subscriptions }), "u1");
    expect(stopped.subscriptions[0]?.isOn).toBe(false);
    expect(toggleSubscription(stopped, "u1").subscriptions[0]?.isOn).toBe(true);
  });
});
