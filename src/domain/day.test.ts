import { describe, expect, it } from "vitest";

import { addDays, addMonths, toDay } from "./day";

describe("days", () => {
  it("writes a date as a day in local time", () => {
    expect(toDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("crosses months and years", () => {
    expect([addDays("2026-12-31", 1), addDays("2027-03-01", -1)]).toEqual(["2027-01-01", "2027-02-28"]);
  });

  it("stays in the month when the next one is shorter", () => {
    expect([addMonths("2027-01-31", 1), addMonths("2028-01-31", 1), addMonths("2027-01-15", -12)]).toEqual(["2027-02-28", "2028-02-29", "2026-01-15"]);
  });
});
