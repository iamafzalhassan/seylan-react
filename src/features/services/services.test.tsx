import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, pickDay, press } from "@/test/steps";

const MAIL = [{ isFromBank: true, isUnread: true, date: "2026-12-30", id: "m1", subject: "Your new card", text: "It is on the way." }];

const dialog = () => within(screen.getByRole("dialog"));

const section = async (user: Awaited<ReturnType<typeof renderApp>>["user"], name: string) => user.click(await screen.findByRole("button", { name, pressed: false }));

describe("Cheques", () => {
  it("orders a book and stops a cheque", async () => {
    const { api, user } = await renderApp({ path: "/services/cheques" });
    await section(user, "Order a cheque book");
    await press(user, "Review");
    await press(user, "Order cheque book");
    await expectBank(api, (bank) => expect(bank.requests[0]?.detail).toBe("25 cheques, collect at branch"));
    await section(user, "Stop a cheque");
    await user.type(screen.getByLabelText("Cheque number"), "12");
    await press(user, "Review");
    expect(screen.getByText("Enter the 6 digits on the cheque.")).toBeVisible();
    await user.type(screen.getByLabelText("Cheque number"), "3456");
    await user.selectOptions(screen.getByLabelText("Why are you stopping it?"), "Lost");
    await press(user, "Review");
    await press(user, "Stop this cheque");
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.cheques.at(-1)).toMatchObject({ number: "123456", status: "Stopped" }));
  });
});

describe("Budget", () => {
  it("adds, changes and removes one", async () => {
    const { api, user } = await renderApp({ path: "/services/budget" });
    await press(user, "Cash");
    await user.type(dialog().getByLabelText("Limit for 30 days, in LKR"), "5000");
    await user.click(dialog().getByRole("button", { name: "Save budget" }));
    expect(await screen.findByRole("button", { name: "Remove Cash budget" })).toBeVisible();
    await expectBank(api, (bank) => expect(bank.budgets).toEqual([{ limit: 5000, name: "Cash" }]));
    await press(user, "Remove Cash budget");
    expect(await screen.findByText("No budgets yet")).toBeVisible();
  });
});

describe("Rates and converter", () => {
  it("converts both ways", async () => {
    const { user } = await renderApp({ path: "/services/rates" });
    const result = await screen.findByRole("status");
    expect(result).toHaveTextContent("You’d pay for 100 USDLKR 30,920.00");
    await user.click(screen.getByLabelText("I’m selling"));
    expect(result).toHaveTextContent("You’d get for 100 USDLKR 30,150.00");
  });
});

describe("Bank calendar", () => {
  it("moves between months and marks holidays", async () => {
    const { user } = await renderApp({ path: "/services/calendar" });
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    await press(user, "Next");
    expect(screen.getAllByText("Independence Day")).toHaveLength(2);
  });
});

describe("Branches and ATMs", () => {
  it("finds a town and offers a visit there", async () => {
    const { user } = await renderApp({ path: "/services/branches" });
    await user.type(await screen.findByLabelText("Town"), "kan");
    expect(screen.getByRole("heading", { level: 2, name: "Kandy" })).toBeVisible();
    await user.click(within(screen.getByRole("main")).getAllByRole("link", { name: "Book a visit" }).at(-1) ?? document.body);
    expect(await screen.findByLabelText("Branch")).toHaveValue("Kandy");
  });
});

describe("Book a visit", () => {
  it("refuses a holiday, books a weekday and cancels it", async () => {
    const { api, user } = await renderApp({ path: "/services/visit" });
    await user.selectOptions(await screen.findByLabelText("Branch"), "Kandy");
    await user.selectOptions(screen.getByLabelText("What’s it about?"), "Loans");
    await pickDay(user, "Date", "15 January 2027");
    await press(user, "Review");
    expect(screen.getByText("The bank is closed for Tamil Thai Pongal Day. Choose another day.")).toBeVisible();
    await pickDay(user, "Date", "14 January 2027");
    await press(user, "Review");
    await press(user, "Book visit");
    await expectBank(api, (bank) => expect(bank.visits[0]).toMatchObject({ branch: "Kandy", date: "2027-01-14", time: "10:00" }));
    await section(user, "Your visits");
    await press(user, "Cancel");
    await press(user, "Cancel visit");
    expect(await screen.findByText("No visits booked")).toBeVisible();
  });
});

describe("Dispute a payment", () => {
  it("reports a payment once", async () => {
    const { api, user } = await renderApp({ path: "/services/dispute", bank: { cardPayments: [{ isBilled: false, isSplit: false, amount: 900, category: "Fuel", date: "2026-12-29", id: "c1", name: "Fuel stop" }] } });
    await user.selectOptions(await screen.findByLabelText("Which payment?"), "c1");
    await user.click(screen.getByLabelText("I didn’t make this payment"));
    expect(screen.getByRole("link", { name: "Freeze your card" })).toBeVisible();
    await press(user, "Review");
    await press(user, "Send report");
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.disputes[0]).toMatchObject({ name: "Fuel stop", paidOn: "2026-12-29" }));
    await press(user, "Report another");
    await user.selectOptions(screen.getByLabelText("Which payment?"), "c1");
    await user.click(screen.getByLabelText("I was charged twice"));
    await press(user, "Review");
    expect(screen.getByText("You already reported this payment.")).toBeVisible();
  });
});

describe("Messages", () => {
  it("reads and deletes a message", async () => {
    const { api, user } = await renderApp({ path: "/services/messages", bank: { mail: MAIL } });
    await press(user, /Your new card/);
    await expectBank(api, (bank) => expect(bank.mail[0]?.isUnread).toBe(false));
    await user.click(dialog().getByRole("button", { name: "Delete" }));
    expect(await screen.findByText("No messages in these dates")).toBeVisible();
  });

  it("sends one", async () => {
    const { api, user } = await renderApp({ path: "/services/messages" });
    await section(user, "Write to us");
    await user.type(screen.getByLabelText("Subject"), "Hello");
    await user.type(screen.getByLabelText("Message"), "A question");
    await press(user, "Send message");
    expect(await screen.findByRole("heading", { name: "Message sent" })).toBeVisible();
    await expectBank(api, (bank) => expect(bank.mail[0]?.subject).toBe("Hello"));
  });
});

describe("Help", () => {
  it("shows made-up contact details", async () => {
    await renderApp({ path: "/services/help" });

    expect(await screen.findByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+94110000123");
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:help@example.com");
    expect(screen.getByText("Demo House, 1 Sample Street, Colombo")).toBeVisible();
  });

  it("answers common questions", async () => {
    await renderApp({ path: "/services/help" });
    expect(await screen.findByText("I’ve lost my card. What now?")).toBeVisible();
    expect(screen.getByRole("link", { name: "Send a message" })).toHaveAttribute("href", "/services/messages");
  });
});
