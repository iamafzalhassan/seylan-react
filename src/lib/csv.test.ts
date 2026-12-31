import { describe, expect, it } from "vitest";

import { toCsv } from "./csv";

describe("toCsv", () => {
  it("quotes every value and stops a spreadsheet from running it as a formula", () => {
    expect(toCsv([["Name", "Amount"], ["=SUM(A1)", "-250.00"], ["Say \"hi\"", "+LKR"]])).toBe("\ufeff\"Name\",\"Amount\"\r\n\"'=SUM(A1)\",\"-250.00\"\r\n\"Say \"\"hi\"\"\",\"'+LKR\"");
  });
});
