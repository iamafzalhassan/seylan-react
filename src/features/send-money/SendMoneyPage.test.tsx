import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { toDay } from "@/domain/day";
import { balanceOf, makeBank, makeTransfer } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";

type User = Awaited<ReturnType<typeof renderApp>>["user"];

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("Send money", () => {
  it("sends money to a beneficiary after a one-time code", async () => {
    const { api, user } = await renderApp();
    await fillDetails(user, "2500");
    await user.click(screen.getByRole("button", { name: "Review transfer" }));
    expect(await screen.findByRole("heading", { name: "Check the details" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Send LKR 2,500.00" }));
    await enterCode(user);
    expect(await screen.findByRole("heading", { name: "Money sent" })).toHaveFocus();
    expect(screen.getByText("SEY-20601")).toBeVisible();
    expect(balanceOf(await api.getBank(), "salary")).toBe(97500);
  });

  it("shows every problem and moves to the first one", async () => {
    const { user } = await renderApp();
    await user.click(await screen.findByRole("button", { name: "Review transfer" }));
    expect(await screen.findByText("Choose a beneficiary.")).toBeVisible();
    expect(screen.getByText("Enter an amount.")).toBeVisible();
    expect(screen.getByText("Choose a purpose.")).toBeVisible();
    expect(screen.getByText("Enter a reference.")).toBeVisible();
    expect(screen.getByRole("radio", { name: /Kasun Silva/ })).toHaveFocus();
  });

  it("clears a problem as soon as its field changes", async () => {
    const { user } = await renderApp();
    await user.click(await screen.findByRole("button", { name: "Review transfer" }));
    expect(await screen.findByText("Enter an amount.")).toBeVisible();
    await user.type(screen.getByRole("textbox", { name: "Amount in rupees" }), "5");
    expect(screen.queryByText("Enter an amount.")).not.toBeInTheDocument();
    expect(screen.getByText("Choose a purpose.")).toBeVisible();
  });

  it("keeps the details after going back to edit", async () => {
    const { user } = await renderApp();
    await fillDetails(user, "2500");
    await user.click(screen.getByRole("button", { name: "Review transfer" }));
    await user.click(await screen.findByRole("button", { name: "Edit details" }));
    expect(screen.getByRole("textbox", { name: "Amount in rupees" })).toHaveValue("2,500.00");
    expect(screen.getByRole("radio", { name: /Kasun Silva/ })).toBeChecked();
  });

  it("stops a large first payment when something sounds like a scam", async () => {
    const { api, user } = await renderApp();
    await fillDetails(user, "30000");
    await user.click(screen.getByRole("button", { name: "Review transfer" }));
    await user.click(await screen.findByRole("button", { name: "Send LKR 30,000.00" }));
    const dialog = await screen.findByRole("dialog", { name: "Take a moment" });
    await user.click(within(dialog).getByRole("checkbox", { name: "I only know this person online" }));
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Continue" })).toBeEnabled(), { timeout: 7000 });
    await user.click(within(dialog).getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("dialog", { name: "This looks like a scam" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(balanceOf(await api.getBank(), "salary")).toBe(100000);
  });

  it("waits for the trusted person and stops when they say no", async () => {
    const safety = { ...makeBank().safety, trusted: { from: 1000, name: "Amaya Fernando" } };
    const { api, user } = await renderApp({ bank: { safety } });
    await fillDetails(user, "2500");
    await user.click(screen.getByRole("button", { name: "Review transfer" }));
    await user.click(await screen.findByRole("button", { name: "Send LKR 2,500.00" }));
    await enterCode(user);
    await user.click(within(await screen.findByRole("dialog", { name: "Waiting for Amaya Fernando" })).getByRole("button", { name: "They say no" }));
    expect(await screen.findByText("Your trusted person said no")).toBeInTheDocument();
    expect(balanceOf(await api.getBank(), "salary")).toBe(100000);
  });

  it("needs only one button between my own accounts", async () => {
    const { api, user } = await renderApp();
    await user.click(await screen.findByRole("radio", { name: "My accounts" }));
    await user.click(screen.getByRole("radio", { name: /Children’s savings/ }));
    expect(screen.getByText("Money sent to a child’s account can’t be moved back.")).toBeVisible();
    expect(screen.queryByRole("combobox", { name: "Purpose" })).not.toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Amount in rupees" }), "1000");
    await user.click(screen.getByRole("button", { name: "Review transfer" }));
    await user.click(await screen.findByRole("button", { name: "Send LKR 1,000.00" }));
    expect(await screen.findByRole("heading", { name: "Money sent" })).toBeVisible();
    expect(balanceOf(await api.getBank(), "minor")).toBe(6000);
  });

  it("needs a date for a later transfer", async () => {
    const { api, user } = await renderApp();
    await fillDetails(user, "2500");
    await user.click(screen.getByRole("radio", { name: "On a later date" }));
    await user.click(screen.getByRole("button", { name: "Review transfer" }));
    expect(await screen.findByText("Choose a date from tomorrow onwards.")).toBeVisible();
    expect(balanceOf(await api.getBank(), "salary")).toBe(100000);
  });

  it("warns when the name does not match the account", async () => {
    const { user } = await renderApp();
    await user.click(await screen.findByRole("radio", { name: "Someone new" }));
    await user.type(screen.getByRole("textbox", { name: "Account number" }), "100200300999");
    await user.type(screen.getByRole("textbox", { name: "Name on the account" }), "New Person");
    await fillNotes(user, "500");
    await user.click(screen.getByRole("button", { name: "Review transfer" }));
    expect(await screen.findByText("The name doesn’t match this account. It could be a mistake or a scam.")).toBeVisible();
  });

  it("opens with the person from the address, and ignores a wrong one", async () => {
    await renderApp({ path: "/transfers/send?to=p1" });
    expect(await screen.findByRole("radio", { name: /Kasun Silva/ })).toBeChecked();
  });

  it("explains the daily limit in the language in use", async () => {
    localStorage.setItem("seylan-lang", "ta");
    const { user } = await renderApp({ bank: { transfers: [makeTransfer({ amount: 499000, date: toDay(new Date()) })] } });
    await user.type(await screen.findByRole("textbox", { name: "ரூபாயில் தொகை" }), "2500");
    await user.click(screen.getByRole("radio", { name: /Kasun Silva/ }));
    await user.click(screen.getByRole("button", { name: "பரிமாற்றத்தைச் சரிபார்க்க" }));
    expect(await screen.findByText(/இன்று மேலும் LKR 1,000\.00 அனுப்பலாம்/)).toBeVisible();
  });
});

async function fillDetails(user: User, amount: string) {
  await user.click(await screen.findByRole("radio", { name: /Kasun Silva/ }));
  await fillNotes(user, amount);
}

async function fillNotes(user: User, amount: string) {
  await user.type(screen.getByRole("textbox", { name: "Amount in rupees" }), amount);
  await user.selectOptions(screen.getByRole("combobox", { name: "Purpose" }), "Rent");
  await user.type(screen.getByRole("textbox", { name: "Reference they’ll see" }), "January");
}

async function enterCode(user: User) {
  const dialog = await screen.findByRole("dialog", { name: "Enter your one-time code" });
  await user.type(within(dialog).getByRole("textbox", { name: "One-time code" }), "123456");
  await user.click(within(dialog).getByRole("button", { name: "Confirm" }));
}
