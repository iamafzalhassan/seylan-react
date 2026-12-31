import { describe, expect, it } from "vitest";

import { makeBank } from "@/test/makeBank";

import { bookVisit, disputable, disputeProblem, removeBudget, reportPayment, saveBudget, sendMail, spentOn, stopCheque, visitProblem } from "./services";

const TODAY = "2026-12-31";

describe("budgets", () => {
  it("adds up only the last 30 days of one kind", () => {
    const activity = [{ amount: -500, account: "salary", date: TODAY, name: "A", kind: "Cash" as const }, { amount: -900, account: "salary", date: "2026-11-30", name: "B", kind: "Cash" as const }, { amount: -70, account: "salary", date: TODAY, name: "C", kind: "Transfer" as const }];
    expect(spentOn(makeBank({ activity }), "Cash", TODAY)).toBe(500);
  });

  it("changes a limit in place and removes it", () => {
    const bank = saveBudget(saveBudget(makeBank(), "Cash", 100), "Cash", 200);
    expect(bank.budgets).toEqual([{ limit: 200, name: "Cash" }]);
    expect(removeBudget(bank, "Cash").budgets).toEqual([]);
  });
});

describe("cheques", () => {
  it("stops a known cheque or records a new one", () => {
    const cheques = [{ amount: 5, date: TODAY, number: "000115", payee: "City Tuition", status: "In clearing" as const }];
    expect(stopCheque(makeBank({ cheques }), "000115").cheques).toMatchObject([{ number: "000115", status: "Stopped" }]);
    expect(stopCheque(makeBank({ cheques }), "000999").cheques).toHaveLength(2);
    expect(() => stopCheque(makeBank({ cheques: [{ ...cheques[0], amount: 5, date: TODAY, number: "000115", payee: "City Tuition", status: "Cleared" }] }), "000115")).toThrow("Cheque refused");
  });
});

describe("branch visits", () => {
  it.each([["2027-01-15", "The bank is closed for {}. Choose another day."], ["2027-01-16", "Branches are closed at weekends. Choose a weekday."]])("is closed on %s", (date, problem) => {
    expect(visitProblem(makeBank(), date, "10:00")?.[0]).toBe(problem);
  });

  it("allows one visit at a time", () => {
    const bank = bookVisit(makeBank(), { branch: "Kandy", date: "2027-01-12", reason: "Loans", time: "10:00" });
    expect(bank.visits[0]?.ref).toBe("VIS-20601");
    expect(visitProblem(bank, "2027-01-12", "10:00")?.[0]).toBe("You already have a visit at this time.");
    expect(visitProblem(bank, "2027-01-12", "11:00")).toBeNull();
  });
});

describe("messages and disputes", () => {
  it("keeps a sent message as read", () => {
    expect(sendMail(makeBank(), { subject: "Hello", text: "Hi" }, TODAY).mail[0]).toMatchObject({ isFromBank: false, isUnread: false, subject: "Hello" });
  });

  it("lists card payments, cash and bills that can be disputed, newest first", () => {
    const activity = [{ amount: -500, account: "salary", date: "2026-12-28", name: "Cash machine", kind: "Cash" as const }, { amount: -90, account: "salary", date: TODAY, name: "Kasun", kind: "Transfer" as const }, { amount: 70, account: "salary", date: TODAY, name: "Refund", kind: "QR payment" as const }];
    const cardPayments = [{ isBilled: false, isSplit: false, amount: 900, category: "Fuel", date: "2026-12-29", id: "c1", name: "Fuel stop" }];
    expect(disputable(makeBank({ activity, cardPayments }))).toEqual([{ amount: 900, id: "c1", name: "Fuel stop", paidOn: "2026-12-29" }, { amount: 500, id: "a0", name: "Cash machine", paidOn: "2026-12-28" }]);
  });

  it("refuses a second report of the same payment", () => {
    const payment = { amount: 10, name: "Shop", paidOn: "2026-12-30" };
    expect(disputeProblem(makeBank(), payment)).toBeNull();
    expect(disputeProblem(reportPayment(makeBank(), payment, TODAY), payment)?.[0]).toBe("You already reported this payment.");
  });

  it("records a report", () => {
    expect(reportPayment(makeBank(), { amount: 10, name: "Shop", paidOn: "2026-12-30" }, TODAY).disputes[0]).toEqual({ amount: 10, date: TODAY, name: "Shop", paidOn: "2026-12-30", ref: "DSP-20601", status: "In review" });
  });
});
