import { describe, expect, it } from "vitest";

import { qrPath } from "./qrCode";

describe("the QR code", () => {
  it("grows with the text", () => {
    expect(qrPath("hello")?.size).toBe(29);
    expect(qrPath("Seylan concept demo, not a real payment; shop=grocery")?.size).toBe(41);
  });

  it("gives up on text that is too long", () => {
    expect(qrPath("x".repeat(200))).toBeNull();
  });
});
