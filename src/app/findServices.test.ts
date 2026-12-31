import { describe, expect, it } from "vitest";

import { findServices } from "./findServices";

const same = (text: string) => text;

describe("findServices", () => {
  it("lists every service before anything is typed", () => {
    expect(findServices("", same).length).toBeGreaterThan(80);
  });

  it("matches every word, in any order", () => {
    expect(findServices("book cheque", same).map(({ name }) => name)).toEqual(["Cheque book request"]);
  });

  it("puts matches on the name before matches on the group", () => {
    expect(findServices("card", same)[0]?.name).toMatch(/card/i);
    expect(findServices("card", same).at(-1)?.name).not.toMatch(/card/i);
  });

  it("finds a service by its translated name", () => {
    expect(findServices("மின்", (text) => text === "Electricity bill" ? "மின்சார பில்" : text).map(({ path }) => path)).toEqual(["/bills/pay"]);
  });
});
