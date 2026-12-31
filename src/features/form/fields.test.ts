import { describe, expect, it } from "vitest";

import { FROZEN } from "@/domain/limits";
import { makeBank } from "@/test/makeBank";

import { type Field, problemsOf, rowsOf } from "./fields";

const check = (fields: readonly Field[], values: Record<string, boolean | string>, spends = false, bank = makeBank()) => problemsOf(fields, values, { spends, bank, showDay: (day) => day });

describe("problemsOf", () => {
  it("asks for each empty field in plain words", () => {
    const fields: readonly Field[] = [{ kind: "text", label: "Mobile number", name: "number" }, { kind: "text", label: "Email", name: "email" }, { kind: "text", label: "Your own reference", name: "note" }, { kind: "select", label: "Biller", name: "biller", options: [] }, { kind: "date", label: "From", name: "day" }];
    expect(check(fields, { biller: "", day: "", email: "", note: "", number: "" })).toEqual({ biller: ["Choose one."], day: ["Choose a date."], email: ["Enter an {}.", "email"], note: ["Enter {}.", "your own reference"], number: ["Enter a {}.", "mobile number"] });
  });

  it("keeps the first letters of a short name in capitals", () => {
    expect(check([{ kind: "text", label: "ETF employer number", name: "number" }], { number: "" })).toEqual({ number: ["Enter an {}.", "ETF employer number"] });
  });

  it("lets optional fields stay empty", () => {
    expect(check([{ isOptional: true, kind: "text", label: "Your own reference", name: "note" }], { note: "" })).toEqual({});
  });

  it("checks digits, emails and dates", () => {
    const fields: readonly Field[] = [{ kind: "digits", label: "Mobile number", least: 10, most: 10, name: "number", wrong: ["Enter {} digits, starting with {}.", 10, 0] }, { kind: "email", label: "Email", name: "email" }, { kind: "date", label: "From", max: "2026-12-01", name: "day" }];
    expect(check(fields, { day: "2026-12-02", email: "afzal", number: "077" })).toEqual({ day: ["Choose {} or earlier.", "2026-12-01"], email: ["Enter an email like {}.", "name@example.com"], number: ["Enter {} digits, starting with {}.", 10, 0] });
  });

  it("refuses more than the account holds, and everything while frozen", () => {
    const fields: readonly Field[] = [{ kind: "amount", label: "Amount", name: "amount" }];
    const bank = makeBank();
    expect(check(fields, { amount: "0", from: "salary" }, true)).toEqual({ amount: ["Enter an amount above zero."] });
    expect(check(fields, { amount: "99,999,999", from: "salary" }, true)["amount"]?.[0]).toBe("That’s more than the LKR {} in {}.");
    expect(check(fields, { amount: "10", from: "salary" }, true, { ...bank, safety: { ...bank.safety, isFrozen: true } })).toEqual({ amount: FROZEN });
  });

  it("asks for a tick only when it must be ticked", () => {
    expect(check([{ kind: "check", label: "Save this biller for next time", name: "keep" }], { keep: false })).toEqual({});
    const agree: Field = { kind: "check", label: "This account is in my name", must: "You can only link your own accounts.", name: "agree" };
    expect([check([agree], { agree: false }), check([agree], { agree: true })]).toEqual([{ agree: ["You can only link your own accounts."] }, {}]);
  });
});

describe("rowsOf", () => {
  it("shows filled fields by their chosen names and leaves passwords out", () => {
    const fields: readonly Field[] = [{ kind: "segment", label: "How often", name: "often", options: [{ label: "Every month", value: "month" }] }, { kind: "amount", label: "Amount", name: "amount" }, { kind: "password", label: "Password", name: "secret" }, { isOptional: true, kind: "text", label: "Your own reference", name: "note" }];
    expect(rowsOf(fields, { amount: "1,500.00", note: "", often: "month", secret: "x" })).toEqual([{ isShort: true, name: "How often", value: "Every month" }, { isShort: true, name: "Amount", value: 1500 }]);
  });

  it("keeps days as days and typed text as typed", () => {
    expect(rowsOf([{ kind: "date", label: "From", name: "day" }, { kind: "text", label: "Payer’s name", name: "payer" }], { day: "2027-01-02", payer: "Home" })).toEqual([{ name: "From", value: { day: "2027-01-02" } }, { isTyped: true, name: "Payer’s name", value: "Home" }]);
  });
});
