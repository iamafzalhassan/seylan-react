import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { makeTransfer } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, pickDay, press } from "@/test/steps";

const ORDER = { amount: 2000, bank: "Commercial Bank", end: "", from: "salary", id: "s1", name: "Kasun Silva", next: "2027-01-05", note: "Rent", number: "100200300401", every: "Monthly", status: "Active" } as const;

describe("Beneficiaries", () => {
  it("adds someone at another bank, with a branch", async () => {
    const { api, user } = await renderApp({ path: "/transfers/beneficiaries" });
    await press(user, "Add beneficiary");
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.queryByLabelText("Branch")).not.toBeInTheDocument();
    await user.type(dialog.getByLabelText("Name"), "Nimal Dias");
    await user.selectOptions(dialog.getByLabelText("Bank"), "NDB Bank");
    await user.type(dialog.getByLabelText("Account or card number"), "100200300401");
    await user.click(dialog.getByRole("button", { name: "Add beneficiary" }));
    expect(dialog.getByText("Enter the branch.")).toBeVisible();
    expect(dialog.getByText("You’ve already saved this account.")).toBeVisible();
    await user.type(dialog.getByLabelText("Branch"), "Galle");
    await user.clear(dialog.getByLabelText("Account or card number"));
    await user.type(dialog.getByLabelText("Account or card number"), "100200300999");
    await user.click(dialog.getByRole("button", { name: "Add beneficiary" }));
    await expectBank(api, (bank) => expect(bank.people.at(-1)).toMatchObject({ branch: "Galle", name: "Nimal Dias" }));
  });

  it("finds and deletes someone", async () => {
    const { api, user } = await renderApp({ path: "/transfers/beneficiaries" });
    await user.type(await screen.findByLabelText("Search beneficiaries"), "zzz");
    expect(screen.getByText("No one matches that")).toBeVisible();
    await user.clear(screen.getByLabelText("Search beneficiaries"));
    expect(within(screen.getByRole("main")).getByRole("link", { name: "Send" })).toHaveAttribute("href", "/transfers/send?to=p1");
    await press(user, "Delete Kasun Silva");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));
    await expectBank(api, (bank) => expect(bank.people).toEqual([]));
  });
});

describe("Transfer history", () => {
  it("filters by who it went to and opens the details", async () => {
    const { user } = await renderApp({ path: "/transfers/history", bank: { transfers: [makeTransfer(), makeTransfer({ kind: "new", ref: "SEY-2", to: "Nimal Dias" })] } });
    await user.selectOptions(await screen.findByLabelText("Sent to"), "new");
    expect(screen.queryByText("Amaya Fernando")).not.toBeInTheDocument();
    await press(user, "Details of transfer SEY-2");
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByText("Someone new")).toBeVisible();
    await user.click(dialog.getByRole("button", { name: "View receipt" }));
    expect(await screen.findByRole("img", { name: /To: Nimal Dias/ })).toBeInTheDocument();
  });
});

describe("Scheduled transfers", () => {
  it("cancels one after asking", async () => {
    const { user } = await renderApp({ path: "/transfers/scheduled", bank: { transfers: [makeTransfer({ date: "2027-01-05", status: "Scheduled" })] } });
    await press(user, "Cancel transfer");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel transfer" }));
    expect(await screen.findByText("Nothing scheduled")).toBeVisible();
    await press(user, "Cancelled");
    expect(screen.getByRole("cell", { name: /Amaya Fernando/ })).toBeInTheDocument();
  });
});

describe("Standing orders", () => {
  it("pauses and stops an order", async () => {
    const { api, user } = await renderApp({ path: "/transfers/standing", bank: { orders: [ORDER] } });
    await press(user, "Pause");
    expect(await screen.findByText("On hold")).toBeVisible();
    await press(user, "Stop");
    await press(user, "Stop standing order");
    await expectBank(api, (bank) => expect(bank.orders).toEqual([]));
  });

  it("keeps Standing orders lit in the tabs", async () => {
    await renderApp({ path: "/transfers/new-standing" });
    const tabs = await screen.findByRole("navigation", { name: "Transfers" });
    expect(within(tabs).getByRole("link", { name: "Standing orders" })).toHaveAttribute("aria-current", "page");
  });

  it("creates one", async () => {
    const { api, user } = await renderApp({ path: "/transfers/new-standing" });
    await user.selectOptions(await screen.findByLabelText("Pay to"), "p1");
    await user.type(screen.getByLabelText("Amount each time"), "2500");
    await user.type(screen.getByLabelText("Reference"), "Rent");
    await press(user, "Review");
    expect(screen.getByText("Choose a date.")).toBeVisible();
    await pickDay(user, "First payment", "10 January 2027");
    await press(user, "Review");
    await press(user, "Create standing order");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Standing order created" })).toBeVisible();
    await expectBank(api, (bank) => expect(bank.orders[0]).toMatchObject({ amount: 2500, every: "Monthly", name: "Kasun Silva" }));
  });
});
