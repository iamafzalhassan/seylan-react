import { describe, expect, it } from "vitest";

import { formatMoney, formatTyping, initialsOf, maskNumber, toNumber } from "./money";

describe("money text", () => {
  it("shows two decimals and commas", () => {
    expect(formatMoney(1234567.5)).toBe("1,234,567.50");
  });

  it("reads typed amounts", () => {
    expect([toNumber("25,000.50"), toNumber(""), toNumber("abc")]).toEqual([25000.5, 0, 0]);
  });

  it("hides all but the last four digits", () => {
    expect(maskNumber("045012876601")).toBe("•••• 6601");
  });

  it("uses the first and last name for initials", () => {
    expect([initialsOf("Afzal"), initialsOf("Kasun de Silva")]).toEqual(["A", "KS"]);
  });
});

describe("formatTyping", () => {
  it.each([["1234", 4, "1,234", 5], ["1,2345", 6, "12,345", 6], ["1,9234", 3, "19,234", 2], ["007", 3, "7", 1], ["12.345", 6, "12.34", 5], [".5", 2, "0.5", 3], ["12a", 3, "12", 2]] as const)("turns %s with the caret at %i into %s with the caret at %i", (typed, caret, text, next) => {
    expect(formatTyping(typed, caret)).toEqual({ caret: next, text });
  });
});
