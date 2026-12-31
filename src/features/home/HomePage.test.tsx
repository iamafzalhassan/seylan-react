import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderApp } from "@/test/renderApp";

const ACTIVITY = [{ amount: 200000, account: "salary", date: "2026-12-30", name: "Monthly salary", kind: "Salary" }, { amount: -9000, account: "salary", date: "2026-12-30", name: "Kasun Silva", kind: "Transfer" }] as const;

describe("Home", () => {
  it("opens from the start of the site and shows where money stands", async () => {
    await renderApp({ path: "/home", bank: { activity: [...ACTIVITY] } });
    expect(await screen.findByRole("heading", { level: 1, name: /Good (morning|afternoon|evening), Afzal/ })).toBeVisible();
    const shortcuts = within(screen.getByRole("navigation", { name: "Shortcuts" }));
    expect(shortcuts.getByRole("link", { name: "Scan to pay" })).toHaveAttribute("href", "/qr/scan");
    expect(screen.getByRole("link", { name: "Pay card bill" })).toHaveAttribute("href", "/cards/pay");
    expect(screen.getByText("Home electricity")).toBeVisible();
  });

  it("filters recent activity", async () => {
    const { user } = await renderApp({ path: "/home", bank: { activity: [...ACTIVITY] } });
    const panel = within(await screen.findByRole("region", { name: "Recent activity" }));
    await user.click(panel.getByRole("button", { name: "Money in" }));
    expect(panel.getByRole("cell", { name: "Monthly salary" })).toBeInTheDocument();
    expect(panel.queryByRole("cell", { name: "Kasun Silva" })).not.toBeInTheDocument();
  });

  it("reads the chart month by month with the arrow keys", async () => {
    await renderApp({ path: "/home", bank: { activity: [...ACTIVITY] } });
    const chart = await screen.findByRole("img", { name: /^Money in and money out/ });
    fireEvent.keyDown(chart, { key: "ArrowLeft" });
    const first = screen.getByRole("status").textContent;
    fireEvent.keyDown(chart, { key: "ArrowLeft" });
    expect(screen.getByRole("status").textContent).not.toBe(first);
    fireEvent.blur(chart);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("works for someone with nothing yet", async () => {
    await renderApp({ path: "/home", bank: { activity: [], billers: [], goals: [], people: [] } });
    expect(await screen.findByText("Nothing coming up")).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Savings goals" })).not.toBeInTheDocument();
  });
});
