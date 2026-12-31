import { describe, expect, it } from "vitest";

import { createPdf } from "./createPdf";

describe("createPdf", () => {
  const photo = new Uint8Array([255, 216, 0, 128, 255, 217]);

  it("points to every object at its exact byte", async () => {
    const bytes = new Uint8Array(await createPdf(photo, { height: 1800, width: 1260 }).arrayBuffer());
    const text = new TextDecoder("latin1").decode(bytes);
    const offsets = [...text.matchAll(/^(\d{10}) 00000 n $/gm)].map(([, offset]) => Number(offset));
    expect(offsets.map((offset, i) => text.startsWith(`${i + 1} 0 obj`, offset))).toEqual([true, true, true, true, true, true]);
    expect(text.slice(Number(/startxref\n(\d+)/.exec(text)?.[1])).startsWith("xref")).toBe(true);
    expect(text).toContain("/MediaBox [0 0 420 600.00]");
  });
});
