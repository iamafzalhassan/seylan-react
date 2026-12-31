import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, pickDay, press } from "@/test/steps";

const TRIP = { usesCard: true, wasOverseas: false, budget: 10000, end: "2027-01-05", place: "Japan", start: "2027-01-01", spent: [] };

const dialog = () => within(screen.getByRole("dialog"));

describe("Currency wallets", () => {
  it("shows what each wallet is worth", async () => {
    await renderApp({ path: "/travel/wallets", bank: { wallets: [{ balance: 100, code: "USD" }] } });
    expect(await screen.findByText("US dollar")).toBeVisible();
    expect(screen.getAllByText(/30,150/)).toHaveLength(2);
  });
});

describe("Exchange money", () => {
  it("buys currency into a new wallet", async () => {
    const { api, user } = await renderApp({ path: "/travel/exchange", bank: { wallets: [] } });
    await user.type(await screen.findByLabelText("Amount in rupees"), "3092");
    await press(user, "Review");
    await press(user, "Exchange now");
    await passCode(user);
    expect(await screen.findByText("Your wallet now has USD 10.00.")).toBeVisible();
    await expectBank(api, (bank) => expect([bank.wallets[0]?.balance, balanceOf(bank, "salary")]).toEqual([10, 96908]));
  });

  it("only changes back what a wallet holds", async () => {
    const { user } = await renderApp({ path: "/travel/exchange", bank: { wallets: [{ balance: 10, code: "EUR" }] } });
    await user.click(await screen.findByLabelText("Change it back"));
    expect(screen.getByLabelText("Currency")).toHaveValue("EUR");
    await user.type(screen.getByLabelText("Amount in rupees"), "90000");
    await press(user, "Review");
    expect(screen.getByText("You have EUR 10.00 to change.")).toBeVisible();
  });
});

describe("Travel mode", () => {
  it("starts a trip and opens it", async () => {
    const { api, user } = await renderApp({ path: "/travel/trip", bank: { trip: null } });
    await user.selectOptions(await screen.findByLabelText("Where to?"), "Japan");
    await user.type(screen.getByLabelText("Trip budget"), "5000");
    await pickDay(user, "Leaving on", "31 December 2026");
    await pickDay(user, "Back on", "31 December 2026");
    await press(user, "Start travel mode");
    await press(user, "See my trip");
    expect(await screen.findByText("Emergency number")).toBeVisible();
    await expectBank(api, (bank) => expect(bank.card.allowsOverseas).toBe(true));
  });

  it("tracks spending and ends", async () => {
    const { api, user } = await renderApp({ path: "/travel/trip", bank: { card: { ...makeBank().card, allowsOverseas: true }, trip: TRIP } });
    await press(user, "Add spending");
    await user.type(dialog().getByLabelText("What was it for?"), "Lunch");
    await user.type(dialog().getByLabelText("Amount, in LKR"), "2500");
    await user.click(dialog().getByRole("button", { name: "Add" }));
    expect(await screen.findByRole("cell", { name: "Lunch" })).toBeInTheDocument();
    await press(user, "End trip");
    await user.click(dialog().getByRole("button", { name: "End trip" }));
    await expectBank(api, (bank) => expect([bank.trip, bank.card.allowsOverseas]).toEqual([null, false]));
    expect(await screen.findByLabelText("Where to?")).toBeVisible();
  });
});
