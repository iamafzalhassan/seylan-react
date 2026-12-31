import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { balanceOf } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

const ACTIVITY = [{ amount: 5000, account: "salary", date: "2026-12-30", name: "Monthly salary", kind: "Salary" }, { amount: -700, account: "salary", date: "2026-12-29", name: "Corner Grocery", kind: "QR payment" }] as const;

describe("Balances", () => {
  it("adds up the accounts and copies a number", async () => {
    const { user } = await renderApp({ path: "/accounts/balances" });
    expect(await screen.findByRole("link", { name: /Salary savings/ })).toHaveAttribute("href", "/accounts/history?account=salary");
    const copy = vi.spyOn(navigator.clipboard, "writeText");
    await press(user, "Copy Salary savings number");
    expect(copy).toHaveBeenCalledWith("045012876601");
    expect(await screen.findByText("Account number copied")).toBeInTheDocument();
  });
});

describe("Account history", () => {
  it("filters the statement of the account in the link", async () => {
    const { user } = await renderApp({ path: "/accounts/history?account=salary", bank: { activity: [...ACTIVITY] } });
    expect(await screen.findByRole("cell", { name: "Monthly salary" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Show"), "out");
    expect(screen.queryByRole("cell", { name: "Monthly salary" })).not.toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Corner Grocery" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Search"), "nothing like it");
    expect(screen.getByText("No transactions match")).toBeVisible();
  });
});

describe("Other banks", () => {
  it("links an account only after the box is ticked", async () => {
    const { api, user } = await renderApp({ path: "/accounts/linked" });
    await press(user, "Link an account");
    await user.selectOptions(screen.getByLabelText("Bank"), "NDB Bank");
    await user.type(screen.getByLabelText("Account number"), "99887766");
    await press(user, "Review");
    expect(screen.getByText("You can only link your own accounts.")).toBeVisible();
    await user.clear(screen.getByLabelText("Account number"));
    await user.type(screen.getByLabelText("Account number"), "045012876601");
    await press(user, "Review");
    expect(screen.getByText("This account is already here.")).toBeVisible();
    await user.clear(screen.getByLabelText("Account number"));
    await user.type(screen.getByLabelText("Account number"), "99887766");
    await user.click(screen.getByLabelText("This account is in my name"));
    await press(user, "Review");
    await press(user, "Link this account");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Account linked" })).toBeVisible();
    await expectBank(api, (bank) => expect(bank.accounts.at(-1)?.name).toBe("NDB Bank savings"));
  });

  it("unlinks an account after asking", async () => {
    const { api, user } = await renderApp({ path: "/accounts/linked" });
    await press(user, "Unlink Bank of Ceylon savings");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Unlink" }));
    expect(await screen.findByText("No linked accounts")).toBeVisible();
    await expectBank(api, (bank) => expect(bank.accounts.some(({ isLinked }) => isLinked)).toBe(false));
  });
});

describe("Money from abroad", () => {
  it("collects a waiting payment into an account", async () => {
    const { api, user } = await renderApp({ path: "/accounts/abroad", bank: { abroad: [{ sent: 100, stage: 2, country: "United Arab Emirates", date: "2026-12-30", ref: "RMT-1", sender: "Shehan Perera", currency: "AED" }] } });
    await press(user, "Collect");
    await press(user, "Collect money");
    await expectBank(api, (bank) => expect([balanceOf(bank, "salary"), bank.abroad[0]?.stage]).toEqual([108140, 3]));
    expect(screen.queryByRole("button", { name: "Collect" })).not.toBeInTheDocument();
  });
});

describe("Requests", () => {
  it("only offers letters for accounts at this bank", async () => {
    await renderApp({ path: "/accounts/letters" });
    expect(await screen.findByRole("radio", { name: /Salary savings/ })).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /Bank of Ceylon/ })).not.toBeInTheDocument();
  });

  it("asks for a letter and lists it", async () => {
    const { user } = await renderApp({ path: "/accounts/letters" });
    await user.type(await screen.findByLabelText("Address it to"), "Visa section");
    await press(user, "Review");
    await press(user, "Request letter");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Letter requested" })).toBeVisible();
    await user.click(within(screen.getByRole("main")).getByRole("link", { name: "Your requests" }));
    expect(await screen.findByRole("cell", { name: "Balance confirmation" })).toBeInTheDocument();
  });

  it("shows the interest before opening a fixed deposit", async () => {
    const { user } = await renderApp({ path: "/accounts/open" });
    await user.click(await screen.findByLabelText("Fixed deposit"));
    await press(user, "50,000");
    expect(screen.getByText(/earn about LKR 4,000.00/)).toBeVisible();
    expect(screen.queryByLabelText("Child’s full name")).not.toBeInTheDocument();
  });
});
