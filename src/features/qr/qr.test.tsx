import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

describe("Scan to pay", () => {
  it("reads a shop’s bill and pays exactly that", async () => {
    const { api, user } = await renderApp({ path: "/qr/scan" });
    await user.click(await screen.findByRole("radio", { name: /Kottu House/ }));
    expect(screen.getByRole("img", { name: "QR code" })).toBeInTheDocument();
    expect(screen.getByLabelText("Amount")).toHaveValue("1,850.00");
    await user.clear(screen.getByLabelText("Amount"));
    await user.type(screen.getByLabelText("Amount"), "10");
    await press(user, "Review");
    expect(screen.getByText("This bill is for LKR 1,850.00.")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: /City Pharmacy/ }));
    await press(user, "Review");
    await press(user, "Pay LKR 2,460.00");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Shop paid" })).toBeVisible();
    await expectBank(api, (bank) => expect(bank.shopPayments[0]).toMatchObject({ amount: 2460, name: "City Pharmacy" }));
  });
});

describe("Your QR code", () => {
  it("can collect into the children’s account", async () => {
    await renderApp({ path: "/qr/mine" });
    expect(await screen.findByRole("radio", { name: /Children/ })).toBeInTheDocument();
  });

  it("shows the amount asked for", async () => {
    const { user } = await renderApp({ path: "/qr/mine" });
    expect(await screen.findByText("Any amount")).toBeVisible();
    await user.type(screen.getByLabelText(/^Amount/), "750");
    expect(screen.queryByText("Any amount")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "QR code" })).toBeInTheDocument();
  });
});

describe("Split a bill", () => {
  it("splits evenly and marks a share as paid", async () => {
    const { api, user } = await renderApp({ path: "/qr/split" });
    await press(user, "Ask for the money");
    expect(screen.getByText("Enter what it was for.")).toBeVisible();
    expect(screen.getByText("Choose at least one person.")).toBeVisible();
    await user.type(screen.getByLabelText("What was it for?"), "Lunch");
    await user.type(screen.getByLabelText("Total you paid, in LKR"), "3000");
    await user.click(screen.getByRole("checkbox", { name: "Kasun Silva" }));
    await press(user, "Ask for the money");
    await press(user, "Mark as paid");
    expect(await screen.findByText("All paid")).toBeVisible();
    await expectBank(api, (bank) => expect(bank.splits[0]?.shares).toEqual([{ isPaid: true, amount: 1500, name: "Kasun Silva" }]));
  });

  it("splits with two people who share a name", async () => {
    const { people } = makeBank();
    const { api, user } = await renderApp({ path: "/qr/split", bank: { people: [...people, ...people.map((person) => ({ ...person, id: "p2", number: "100200300402" }))] } });
    await user.type(await screen.findByLabelText("What was it for?"), "Lunch");
    await user.type(screen.getByLabelText("Total you paid, in LKR"), "9000");
    for (const box of screen.getAllByRole("checkbox", { name: "Kasun Silva" })) await user.click(box);
    await press(user, "Ask for the money");
    await expectBank(api, (bank) => expect(bank.splits[0]?.shares.map(({ amount }) => amount)).toEqual([3000, 3000]));
  });
});

describe("Cash without a card", () => {
  it("makes a code, then cancels it and returns the money", async () => {
    const { api, user } = await renderApp({ path: "/qr/cash" });
    await user.type(await screen.findByLabelText("Amount"), "1250");
    await press(user, "Review");
    expect(screen.getByText("Enter an amount in steps of LKR 500.")).toBeVisible();
    await press(user, "2,000");
    await press(user, "Review");
    await press(user, "Get my code");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: /^Your code is \d{3} \d{3}$/ })).toBeVisible();
    await press(user, "Your codes");
    await press(user, "Cancel");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel code" }));
    await expectBank(api, (bank) => expect([balanceOf(bank, "salary"), balanceOf(bank, "house"), bank.codes[0]?.status]).toEqual([100000, 50000, "Cancelled"]));
  });
});
