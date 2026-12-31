import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";

import { collectRemittance, endTrip, exchange, exchangeProblem, startTrip } from "./currency";

const TODAY = "2026-12-31";

describe("wallets", () => {
  it("buys at the selling rate and opens a new wallet", () => {
    const bank = exchange(makeBank(), { amount: 35840, account: "salary", code: "EUR", way: "buy" }, TODAY);
    expect(balanceOf(bank, "salary")).toBe(64160);
    expect(bank.wallets.at(-1)).toEqual({ balance: 100, code: "EUR" });
    expect(bank.exchanges[0]).toEqual({ other: 100, rate: 358.4, date: TODAY, code: "EUR", way: "buy" });
  });

  it("changes money back at the buying rate, up to what the wallet holds", () => {
    const bank = exchange(makeBank(), { amount: 30150, account: "salary", code: "USD", way: "sell" }, TODAY);
    expect(balanceOf(bank, "salary")).toBe(130150);
    expect(bank.wallets[0]?.balance).toBe(0);
    expect(exchangeProblem(makeBank(), { amount: 30500, account: "salary", code: "USD", way: "sell" })).toEqual(["You have {} to change.", "USD 100.00"]);
    expect(exchangeProblem(makeBank(), { amount: 0.5, account: "salary", code: "USD", way: "buy" })).toEqual(["Enter a larger amount."]);
  });
});

describe("travel mode", () => {
  it("puts the card back how it was after the trip", () => {
    const away = startTrip(makeBank(), { usesCard: true, budget: 50000, end: "2027-01-10", place: "India", start: TODAY });
    expect(away.card.allowsOverseas).toBe(true);
    const home = endTrip(away);
    expect(home.card.allowsOverseas).toBe(false);
    expect(home.trip).toBeNull();
  });
});

describe("money from abroad", () => {
  it("is collected once", () => {
    const abroad = [{ sent: 100, stage: 2, country: "Australia", date: TODAY, ref: "RMT-1", sender: "Maya Perera", currency: "AUD" as const }];
    const bank = collectRemittance(makeBank({ abroad }), "RMT-1", "house", TODAY);
    expect(balanceOf(bank, "house")).toBe(69420);
    expect(bank.abroad[0]?.stage).toBe(3);
    expect(collectRemittance(bank, "RMT-1", "house", TODAY)).toBe(bank);
  });
});
