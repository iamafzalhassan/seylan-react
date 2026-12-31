import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

const PAID = { amount: 1500, date: "2026-12-31", from: "house", name: "Home electricity", ref: "PAY-1", group: "Bill", status: "Paid" } as const;

describe("Pay a bill", () => {
  it("fills in what is due and pays it", async () => {
    const { api, user } = await renderApp({ path: "/bills/pay" });
    await user.selectOptions(await screen.findByLabelText("Biller"), "b1");
    expect(screen.getByLabelText("Amount")).toHaveValue("7,640.00");
    await press(user, "Review");
    expect(await screen.findByRole("heading", { name: "Check the details" })).toHaveFocus();
    await press(user, "Pay LKR 7,640.00");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Bill paid" })).toBeVisible();
    expect(screen.getByText("PAY-20601")).toBeVisible();
    expect(screen.getByRole("button", { name: "View receipt" })).toBeVisible();
    await expectBank(api, (bank) => expect([balanceOf(bank, "house"), bank.billers[0]?.due]).toEqual([42360, 0]));
  });

  it("opens with the biller from the link", async () => {
    await renderApp({ path: "/bills/pay?biller=b2" });
    expect(await screen.findByLabelText("Amount")).toHaveValue("1,980.00");
  });

  it("points out what is missing and saves a new biller", async () => {
    const { api, user } = await renderApp({ path: "/bills/pay" });
    await user.click(await screen.findByLabelText("One-off bill"));
    await press(user, "Review");
    expect(screen.getByText("Enter an account number on the bill.")).toBeVisible();
    expect(screen.getByLabelText("Type of bill")).toHaveFocus();
    await user.selectOptions(screen.getByLabelText("Type of bill"), "Water");
    await user.type(screen.getByLabelText("Account number on the bill"), "990011");
    await user.type(screen.getByLabelText("Amount"), "500");
    await user.click(screen.getByLabelText("Save this biller for next time"));
    await press(user, "Review");
    await press(user, "Pay LKR 500.00");
    await passCode(user);
    await expectBank(api, (bank) => expect([bank.payments[0]?.name, bank.billers.at(-1)?.number]).toEqual(["National Water Supply and Drainage Board", "990011"]));
  });
});

describe("Pay several bills", () => {
  it("pays the ticked bills together", async () => {
    const { api, user } = await renderApp({ path: "/bills/bulk" });
    await user.click(await screen.findByRole("checkbox", { name: /Home water/ }));
    await press(user, "Pay LKR 7,640.00");
    await passCode(user);
    expect(await screen.findByText("1 bill paid")).toBeInTheDocument();
    await expectBank(api, (bank) => expect(bank.billers.map(({ due }) => due)).toEqual([0, 1980]));
  });
});

describe("Mobile reload", () => {
  it("wants ten digits starting with 0", async () => {
    const { user } = await renderApp({ path: "/bills/reload" });
    await user.type(await screen.findByLabelText("Mobile number"), "7700001234");
    await press(user, "500");
    await press(user, "Review");
    expect(screen.getByText("Start the number with 0.")).toBeVisible();
  });
});

describe("Saved billers", () => {
  it("adds, renames and deletes a biller", async () => {
    const { api, user } = await renderApp({ path: "/bills/billers" });
    await press(user, "Add a biller");
    await user.type(screen.getByLabelText("Account number on the bill"), "55667788");
    await user.type(screen.getByLabelText("Name it"), "Mum’s electricity");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Add biller" }));
    expect(await screen.findByText("Biller added")).toBeInTheDocument();
    await press(user, "Edit Home water");
    await user.clear(screen.getByLabelText("Name it"));
    await user.type(screen.getByLabelText("Name it"), "Garden water");
    await press(user, "Save changes");
    await screen.findByText("Garden water");
    await press(user, "Delete Garden water");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));
    await expectBank(api, (bank) => expect(bank.billers.map(({ nick }) => nick)).toEqual(["Home electricity", "Mum’s electricity"]));
  });
});

describe("Government payments", () => {
  it("finds a payment and pays it", async () => {
    const { api, user } = await renderApp({ path: "/bills/government" });
    await user.type(await screen.findByLabelText("Search"), "fine sheet");
    expect(screen.getByText("No payment matches that")).toBeVisible();
    await user.clear(screen.getByLabelText("Search"));
    await user.type(screen.getByLabelText("Search"), "traffic");
    await user.click(screen.getByRole("link", { name: "Pay Traffic fine" }));
    await user.type(await screen.findByLabelText("Fine sheet number"), "TF 100");
    await user.type(screen.getByLabelText("Amount"), "2000");
    await press(user, "Review");
    await press(user, "Pay LKR 2,000.00");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Payment made" })).toBeVisible();
    await expectBank(api, (bank) => expect(bank.payments[0]).toMatchObject({ amount: 2000, group: "Government", name: "Traffic fine" }));
  });
});

describe("ETF payments", () => {
  it("works out 3% and finishes a saved draft", async () => {
    const { api, user } = await renderApp({ path: "/bills/etf" });
    await user.type(await screen.findByLabelText("Number of employees"), "4");
    await user.type(screen.getByLabelText("Total earnings"), "200000");
    expect(screen.getByLabelText("ETF to pay (3%)")).toHaveValue("6,000.00");
    await press(user, "Save as draft");
    await press(user, "Continue");
    expect(await screen.findByLabelText("Number of employees")).toHaveValue("4");
    await press(user, "Review");
    await press(user, "Pay LKR 6,000.00");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "ETF payment made" })).toBeVisible();
    await expectBank(api, (bank) => expect([bank.etf.drafts.length, bank.etf.history[0]?.staff]).toEqual([0, 4]));
  });
});

describe("Giving", () => {
  it("sets up a monthly gift", async () => {
    const { api, user } = await renderApp({ path: "/bills/giving" });
    await user.click(await screen.findByRole("radio", { name: /Flood relief fund/ }));
    await user.click(screen.getByLabelText("Every month"));
    await press(user, "1,000");
    await press(user, "Review");
    expect(screen.getByText("Shared")).toBeVisible();
    await press(user, "Give LKR 1,000.00");
    await passCode(user);
    await expectBank(api, (bank) => expect([bank.orders[0]?.name, bank.payments[0]?.group]).toEqual(["Flood relief fund", "Giving"]));
  });
});

describe("Payment history", () => {
  it("filters by type and opens a receipt", async () => {
    const { user } = await renderApp({ path: "/bills/history", bank: { payments: [PAID, { ...PAID, group: "Reload", name: "Dialog reload", ref: "PAY-2" }] } });
    await user.selectOptions(await screen.findByLabelText("Type"), "Bill");
    expect(screen.queryByText("Dialog reload")).not.toBeInTheDocument();
    await press(user, "View, Receipt for Home electricity");
    expect(await screen.findByRole("img", { name: /Paid to: Home electricity/ })).toBeInTheDocument();
  });
});
