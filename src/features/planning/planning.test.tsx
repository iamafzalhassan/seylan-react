import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

const ACTIVITY = [{ amount: 100000, account: "salary", date: "2026-12-28", name: "Monthly salary", kind: "Salary" }] as const;

describe("Bill forecast", () => {
  it("lists what is still to go out", async () => {
    await renderApp({ path: "/planning/forecast", bank: { activity: [...ACTIVITY] } });
    expect(await screen.findByRole("cell", { name: "Home electricity" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /^Your balance going down/ })).toBeInTheDocument();
  });
});

describe("Payday sorter", () => {
  it("refuses more than the whole salary, then sorts it now", async () => {
    const { api, user } = await renderApp({ path: "/planning/payday", bank: { activity: [...ACTIVITY] } });
    await user.selectOptions(await screen.findByLabelText("For bills, into Household savings"), "60");
    await user.selectOptions(screen.getByLabelText("For savings"), "50");
    await press(user, "Save the split");
    expect(screen.getByText("The two shares can’t pass 100%.")).toBeVisible();
    await user.selectOptions(screen.getByLabelText("For savings"), "10");
    await user.click(screen.getByLabelText("Sort my last salary now too"));
    await press(user, "Save the split");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Salary sorted" })).toBeVisible();
    await expectBank(api, (bank) => expect([balanceOf(bank, "salary"), balanceOf(bank, "house"), bank.goals[0]?.saved]).toEqual([30000, 110000, 11000]));
  });
});

describe("Year in review", () => {
  it("turns the cards and starts again", async () => {
    const { user } = await renderApp({ path: "/planning/year", bank: { activity: [...ACTIVITY] } });
    expect(await screen.findByRole("button", { name: "Back" })).toBeDisabled();
    for (let turn = 0; turn < 6; turn += 1) await press(user, "Next");
    expect(screen.getByText("Set aside for goals")).toBeVisible();
    await press(user, "See it again");
    expect(screen.getByText("Your year in money")).toBeVisible();
  });
});

describe("Ask your bank", () => {
  it("answers what it knows and says so when it doesn’t", async () => {
    const { user } = await renderApp({ path: "/planning/ask" });
    await user.type(await screen.findByLabelText("Your question"), "what is my next bill{Enter}");
    const chat = within(screen.getByRole("log"));
    expect(chat.getByText(/Home electricity is next/)).toBeInTheDocument();
    await user.type(screen.getByLabelText("Your question"), "tell me a joke{Enter}");
    expect(chat.getByText("I can’t answer that one yet. Try one of the questions below.")).toBeInTheDocument();
    await press(user, "What do I owe on my card?");
    expect(chat.getByText(/You owe LKR 15,000.00/)).toBeInTheDocument();
  });
});
