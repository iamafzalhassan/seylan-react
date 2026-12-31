import { describe, expect, it } from "vitest";

import { clampDay, daysOfMonth, leadOf, moveBy, yearsAround } from "./calendarDays";

describe("calendar", () => {
  it("lists every day of a month", () => {
    expect([daysOfMonth("2028-02-10").length, daysOfMonth("2026-12-31").at(-1)]).toEqual([29, "2026-12-31"]);
  });

  it("starts the week on Monday", () => {
    expect([leadOf("2026-06-15"), leadOf("2026-11-15")]).toEqual([1, 7]);
  });

  it("shows twelve years at a time", () => {
    expect(yearsAround("2026-12-31")).toEqual(["2016-12-31", "2017-12-31", "2018-12-31", "2019-12-31", "2020-12-31", "2021-12-31", "2022-12-31", "2023-12-31", "2024-12-31", "2025-12-31", "2026-12-31", "2027-12-31"]);
  });

  it("keeps a day inside the allowed range", () => {
    expect([clampDay("2026-12-01", "2027-01-01"), clampDay("2027-01-05", "2027-01-01"), clampDay("2027-01-05", "", "2027-01-02")]).toEqual(["2027-01-01", "2027-01-05", "2027-01-02"]);
  });

  it.each([["days", "ArrowDown", "2027-01-07"], ["days", "Home", "2026-12-28"], ["days", "End", "2027-01-03"], ["days", "PageDown", "2027-01-31"], ["months", "ArrowRight", "2027-01-31"], ["months", "ArrowUp", "2026-09-30"], ["years", "ArrowLeft", "2025-12-31"], ["days", "Enter", null]] as const)("moves in %s with %s to %s", (view, key, day) => {
    expect(moveBy("2026-12-31", view, key)).toBe(day);
  });
});
