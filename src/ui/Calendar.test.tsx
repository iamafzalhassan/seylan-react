import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LanguageProvider } from "@/i18n/LanguageProvider";

import { Calendar } from "./Calendar";

describe("Calendar", () => {
  it("names a month by the words it shows", () => {
    render(<LanguageProvider><Calendar max="2027-12-31" min="2026-01-01" onPick={() => undefined} unit="month" value="2026-12-01" /></LanguageProvider>);
    expect(screen.getByRole("button", { name: "Jan 2026" })).toHaveTextContent("Jan");
  });
});
