import { describe, expect, it, vi } from "vitest";

import { formatDay, formatFullDay, formatMonth, monthNames, weekdayNames } from "./dates";

describe("dates", () => {
  it.each([["en", "31 Dec 2026"], ["si", "2026 දෙසැම්බර් 31"], ["ta", "31 டிசம்பர் 2026"]] as const)("writes a day in %s", (language, text) => {
    expect(formatDay("2026-12-31", language)).toBe(text);
  });

  it("writes a full day for screen readers", () => {
    expect([formatFullDay("2026-12-31", "en"), formatFullDay("2026-12-31", "si")]).toEqual(["Thursday 31 December 2026", "2026 දෙසැම්බර් 31 බ්‍රහස්පතින්දා"]);
  });

  it("does not need the browser to know Sinhala or Tamil", () => {
    const { DateTimeFormat } = Intl;
    vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (_, options) {
      return new DateTimeFormat("en-GB", options);
    });
    expect([formatDay("2026-12-31", "si"), formatDay("2026-12-31", "ta"), formatFullDay("2026-12-31", "ta")]).toEqual(["2026 දෙසැම්බර් 31", "31 டிசம்பர் 2026", "வியாழன் 31 டிசம்பர் 2026"]);
    vi.restoreAllMocks();
  });

  it("writes a month", () => {
    expect([formatMonth("2026-12-31", "en"), formatMonth("2026-12-31", "si")]).toEqual(["December 2026", "2026 දෙසැම්බර්"]);
  });

  it("starts the week on Monday and the year in January", () => {
    expect([weekdayNames("en")[0], weekdayNames("en").length, monthNames("en")[0], monthNames("en").length]).toEqual(["Mo", 7, "Jan", 12]);
  });
});
