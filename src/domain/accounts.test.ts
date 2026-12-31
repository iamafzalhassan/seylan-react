import { describe, expect, it } from "vitest";

import { balanceOf, makeBank, makeTransfer } from "@/test/makeBank";

import { filterStatement, linkAccount, moveFromLinked, statementOf } from "./accounts";
import { cancelTransfer, createOrder, stopOrder, toggleOrder } from "./orders";
import { personProblems, savePerson } from "./people";
import { freeze, toggleToken, unfreeze } from "./settings";

const TODAY = "2026-12-31";

describe("the statement", () => {
  const activity = [{ amount: -500, account: "salary", date: TODAY, name: "ATM withdrawal", kind: "Cash" as const }, { amount: 2000, account: "salary", date: "2026-12-30", name: "Monthly salary", kind: "Salary" as const }, { amount: 5, account: "house", date: TODAY, name: "Interest", kind: "Interest" as const }];
  const lines = statementOf(makeBank({ activity }), "salary");

  it("shows the balance after each line", () => {
    expect(lines.map(({ balance }) => balance)).toEqual([100000, 100500]);
  });

  it("filters by words, direction and dates", () => {
    expect(filterStatement(lines, { end: "", query: "atm", start: "", way: "" })).toHaveLength(1);
    expect(filterStatement(lines, { end: "", query: "", start: "", way: "in" })[0]?.name).toBe("Monthly salary");
    expect(filterStatement(lines, { end: "2026-12-30", query: "", start: "2026-12-30", way: "" })).toHaveLength(1);
  });
});

describe("other banks", () => {
  it("links an account and moves money from it", () => {
    const linked = linkAccount(makeBank(), { bank: "NDB Bank", kind: "current", number: "123456" });
    const account = linked.accounts.at(-1);
    expect(account).toMatchObject({ isLinked: true, balance: 25000, name: "NDB Bank current" });
    const moved = moveFromLinked(linked, { amount: 5000, from: account?.id ?? "", to: "house" }, TODAY);
    expect(balanceOf(moved, "house")).toBe(55000);
    expect(balanceOf(moved, account?.id ?? "")).toBe(20000);
  });
});

describe("standing orders", () => {
  it("creates, pauses and stops one", () => {
    const created = createOrder(makeBank(), { amount: 100, end: "", every: "Weekly", from: "salary", next: "2027-01-02", note: "Rent", person: "p1" });
    const id = created.orders[0]?.id ?? "";
    expect(created.orders[0]).toMatchObject({ bank: "Commercial Bank", name: "Kasun Silva", status: "Active" });
    expect(toggleOrder(created, id).orders[0]?.status).toBe("Paused");
    expect(stopOrder(created, id).orders).toEqual([]);
  });

  it("cancels only a scheduled transfer", () => {
    const transfers = [makeTransfer({ ref: "SEY-1", status: "Scheduled" }), makeTransfer({ ref: "SEY-2" })];
    expect(cancelTransfer(makeBank({ transfers }), "SEY-1").transfers[0]?.status).toBe("Cancelled");
    expect(cancelTransfer(makeBank({ transfers }), "SEY-2").transfers[1]?.status).toBe("Sent");
  });
});

describe("beneficiaries", () => {
  const person = { bank: "NDB Bank", branch: "Galle", name: "New Person", number: "100 200-300999", type: "account" as const };

  it("stores the number without spaces and drops the branch for this bank", () => {
    expect(savePerson(makeBank(), person).people.at(-1)?.number).toBe("100200300999");
    expect(savePerson(makeBank(), { ...person, bank: "Seylan Bank" }).people.at(-1)?.branch).toBe("");
  });

  it("explains what is wrong", () => {
    expect(personProblems(makeBank(), { ...person, branch: "", name: " ", number: "12" })).toEqual({ branch: ["Enter the branch."], name: ["Enter a {}.", "name"], number: ["Enter {} to {} digits.", 6, 19] });
    expect(personProblems(makeBank(), { ...person, number: "100200300401" }).number?.[0]).toBe("You’ve already saved this account.");
    expect(personProblems(makeBank(), { ...person, number: "100200300401" }, "p1").number).toBeUndefined();
  });
});

describe("safety and settings", () => {
  it("freezes the card too, and puts it back how it was", () => {
    const frozen = freeze(makeBank());
    expect(frozen.safety.isFrozen).toBe(true);
    expect(frozen.card.isFrozen).toBe(true);
    expect(unfreeze(frozen).card.isFrozen).toBe(false);
    const already = makeBank({ card: { ...makeBank().card, isFrozen: true } });
    expect(unfreeze(freeze(already)).card.isFrozen).toBe(true);
  });

  it("sends codes by SMS again when the token is turned off", () => {
    const on = toggleToken(makeBank());
    const chosen = { ...on, settings: { ...on.settings, codeBy: "token" as const } };
    expect(toggleToken(chosen).settings).toMatchObject({ hasToken: false, codeBy: "sms" });
  });
});
