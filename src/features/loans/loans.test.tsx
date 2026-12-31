import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

describe("Your loans", () => {
  it("shows how much is left", async () => {
    await renderApp({ path: "/loans/loans" });
    expect(await screen.findByRole("heading", { name: "Gold loan" })).toBeVisible();
    expect(screen.getByRole("img", { name: "31% paid" })).toBeInTheDocument();
  });
});

describe("Gold loans", () => {
  it("pays part of one and records it", async () => {
    const { api, user } = await renderApp({ path: "/loans/gold" });
    await user.type(await screen.findByLabelText("Amount"), "24000");
    await press(user, "Review");
    await press(user, "Pay LKR 24,000.00");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Payment made" })).toBeVisible();
    await expectBank(api, (bank) => expect([bank.loans[0]?.left, balanceOf(bank, "salary"), bank.loanEvents[0]?.type]).toEqual([100000, 76000, "Part payment"]));
  });

  it("keeps a top-up within the gold’s value", async () => {
    const { user } = await renderApp({ path: "/loans/gold" });
    await user.click(await screen.findByLabelText("Borrow more"));
    await user.type(screen.getByLabelText("Amount"), "70000");
    await press(user, "Review");
    expect(screen.getByText("You can borrow up to LKR 60,000.00 more.")).toBeVisible();
  });
});

describe("Borrow against a deposit", () => {
  it("needs the agreement and stays under the ceiling", async () => {
    const { api, user } = await renderApp({ path: "/loans/deposit" });
    await user.type(await screen.findByLabelText("Amount to borrow"), "700000");
    await user.selectOptions(screen.getByLabelText("What is it for?"), "Education");
    await press(user, "Review");
    expect(screen.getByText("You can borrow up to LKR 600,000.00.")).toBeVisible();
    expect(screen.getByText("Tick this to continue.")).toBeVisible();
    await press(user, "100,000");
    await user.click(screen.getByLabelText("I agree to use my fixed deposit as security"));
    await press(user, "Review");
    await press(user, "Send request");
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.requests[0]?.detail).toBe("LKR 100,000.00 over 12 months"));
  });
});

describe("Loan calculator", () => {
  it("works out the payment as the sliders move", async () => {
    await renderApp({ path: "/loans/calculator" });
    const rate = await screen.findByLabelText("Interest rate");
    expect(screen.getByText("14% a year")).toBeVisible();
    fireEvent.change(rate, { target: { value: "10" } });
    expect(screen.getByText("10% a year")).toBeVisible();
    expect(screen.getByRole("complementary", { name: "Monthly payment" })).toHaveTextContent("21,247.04");
  });
});

describe("Loan history", () => {
  it("says when there is none", async () => {
    await renderApp({ path: "/loans/history" });
    expect(await screen.findByText("No loan payments yet")).toBeVisible();
  });
});
