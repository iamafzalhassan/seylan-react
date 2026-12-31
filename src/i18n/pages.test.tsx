import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { renderApp } from "@/test/renderApp";

describe("pages in Sinhala", () => {
  afterEach(() => localStorage.clear());

  it("translates the note under a payment", async () => {
    localStorage.setItem("seylan-lang", "si");
    await renderApp({ path: "/loans/deposit" });
    expect(await screen.findByText("වසරකට 12%ක නියැදි ඇස්තමේන්තුවකි")).toBeInTheDocument();
  });

  it("translates each part of a choice", async () => {
    localStorage.setItem("seylan-lang", "si");
    await renderApp({ path: "/transfers/new-standing" });
    expect(await screen.findByRole("option", { name: "Kasun Silva, කොමර්ෂල් බැංකුව" })).toBeInTheDocument();
  });

  it("translates a request the person made", async () => {
    localStorage.setItem("seylan-lang", "si");
    const requests = [{ detail: "2026-12-01 to 2026-12-31, email", date: "2026-12-31", ref: "REQ-1", type: "Card statement", status: "In review" }];
    await renderApp({ path: "/accounts/requests", bank: { requests } as never });
    expect(await screen.findByText("2026 දෙසැම්බර් 1 සිට 2026 දෙසැම්බර් 31 දක්වා, විද්‍යුත් තැපෑල")).toBeInTheDocument();
  });
});
