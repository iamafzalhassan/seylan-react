import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

const PAYMENT = { isBilled: false, isSplit: false, amount: 12000, category: "Shopping", date: "2026-12-30", id: "c1", name: "Clothes shop" } as const;

const dialog = () => within(screen.getByRole("dialog"));

describe("Your card", () => {
  it("freezes and unfreezes", async () => {
    const { api, user } = await renderApp({ path: "/cards/card" });
    await user.click(await screen.findByRole("switch", { name: /Freeze card/ }));
    expect(await screen.findByText("Frozen")).toBeVisible();
    await expectBank(api, (bank) => expect(bank.card.isFrozen).toBe(true));
  });
});

describe("Pay card bill", () => {
  it("fills in the minimum and warns about interest", async () => {
    const { api, user } = await renderApp({ path: "/cards/pay" });
    expect(await screen.findByLabelText("Amount")).toHaveValue("15,000.00");
    await user.click(screen.getByLabelText("Minimum"));
    expect(screen.getByLabelText("Amount")).toHaveValue("1,000.00");
    expect(screen.getByText(/interest is charged on the rest/)).toBeVisible();
    await press(user, "Review");
    await press(user, "Pay LKR 1,000.00");
    expect(await screen.findByRole("heading", { name: "Card payment made" })).toBeVisible();
    expect(screen.getByRole("button", { name: "View receipt" })).toBeVisible();
    await expectBank(api, (bank) => expect([bank.card.owed, balanceOf(bank, "salary")]).toEqual([14000, 99000]));
  });
});

describe("Pay in instalments", () => {
  it("shows the cost and starts a plan", async () => {
    const { api, user } = await renderApp({ path: "/cards/instalments", bank: { cardPayments: [PAYMENT] } });
    await user.click(await screen.findByRole("radio", { name: /Clothes shop/ }));
    await user.click(screen.getByLabelText("3 months"));
    await press(user, "Review");
    await press(user, "Start this plan");
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.plans[0]).toMatchObject({ each: 4080, months: 3 }));
  });
});

describe("Reward points", () => {
  it("refuses a reward that costs too much", async () => {
    const { api, user } = await renderApp({ path: "/cards/rewards" });
    await user.click(await screen.findByRole("radio", { name: /Phone voucher/ }));
    await press(user, "Review");
    expect(screen.getByText("You don’t have enough points for this yet.")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: /LKR 1,000 off/ }));
    await press(user, "Review");
    await press(user, "Use 1,000 points");
    expect(await screen.findByRole("heading", { name: "Taken off your bill" })).toBeVisible();
    await expectBank(api, (bank) => expect([bank.points, bank.card.owed]).toEqual([2000, 14000]));
  });
});

describe("Virtual cards", () => {
  it("creates one, shows its details after a code, and charges it", async () => {
    const { api, user } = await renderApp({ path: "/cards/virtual", bank: { virtualCards: [] } });
    await press(user, "New virtual card");
    await user.type(dialog().getByLabelText("Card name"), "Free trial");
    await user.type(dialog().getByLabelText("Most it can spend, in LKR"), "3000");
    await user.click(dialog().getByRole("button", { name: "Create card" }));
    await press(user, "Details");
    await passCode(user);
    expect(await screen.findByText("Security code")).toBeVisible();
    await user.click(dialog().getByRole("button", { name: "Close" }));
    await press(user, "Try a payment");
    await user.type(dialog().getByLabelText("Amount, in LKR"), "5000");
    await user.click(dialog().getByRole("button", { name: "Pay" }));
    expect(dialog().getByText("This card can spend up to LKR 3,000.00.")).toBeVisible();
    await user.clear(dialog().getByLabelText("Amount, in LKR"));
    await user.type(dialog().getByLabelText("Amount, in LKR"), "500");
    await user.click(dialog().getByRole("button", { name: "Pay" }));
    await expectBank(api, (bank) => expect(bank.virtualCards[0]?.spent).toBe(500));
  });
});

describe("Subscriptions", () => {
  it("stops one after asking", async () => {
    const { api, user } = await renderApp({ path: "/cards/subscriptions", bank: { subscriptions: [{ isOn: true, amount: 1200, idleDays: 45, id: "u1", name: "Film club", next: "2027-01-08" }] } });
    expect(await screen.findByText("Not used for 45 days")).toBeVisible();
    await press(user, "Stop");
    await press(user, "Stop payments");
    await expectBank(api, (bank) => expect(bank.subscriptions[0]?.isOn).toBe(false));
  });
});

describe("Card controls", () => {
  it("asks before the gambling block goes off", async () => {
    const { api, user } = await renderApp({ path: "/cards/controls" });
    await user.click(await screen.findByRole("switch", { name: /Block gambling/ }));
    await user.click(dialog().getByRole("button", { name: "Go back" }));
    expect(screen.getByRole("switch", { name: /Block gambling/ })).toBeChecked();
    await user.click(screen.getByRole("switch", { name: /Tap to pay/ }));
    await expectBank(api, (bank) => expect([bank.card.blocksGambling, bank.card.allowsTap]).toEqual([true, false]));
  });
});

describe("Cash advance", () => {
  it("keeps within the cash limit", async () => {
    const { api, user } = await renderApp({ path: "/cards/advance" });
    await press(user, "50,000");
    await press(user, "Review");
    expect(screen.getByText("You can take up to LKR 30,000.00.")).toBeVisible();
    await press(user, "10,000");
    await press(user, "Review");
    await press(user, "Move LKR 10,000.00");
    await passCode(user);
    await expectBank(api, (bank) => expect([bank.card.cashLimit, balanceOf(bank, "salary")]).toEqual([20000, 110000]));
  });
});

describe("Lost or stolen card", () => {
  it("blocks the card for good", async () => {
    const { user } = await renderApp({ path: "/cards/lost" });
    await press(user, "Review");
    await press(user, "Block this card");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Card blocked" })).toBeVisible();
  });

  it("closes the pages that need a working card", async () => {
    await renderApp({ path: "/cards/advance", bank: { card: { ...makeBank().card, isBlocked: true } } });
    expect(await screen.findByText("This card is blocked")).toBeVisible();
  });
});

describe("Card transactions, spending and statements", () => {
  it("splits billed from not billed", async () => {
    const { user } = await renderApp({ path: "/cards/transactions", bank: { cardPayments: [PAYMENT, { ...PAYMENT, isBilled: true, id: "c2", name: "Fuel stop" }] } });
    expect(await screen.findByRole("cell", { name: "Clothes shop" })).toBeInTheDocument();
    await press(user, "Last bill");
    expect(screen.getByRole("cell", { name: "Fuel stop" })).toBeInTheDocument();
  });

  it("shows spending by kind", async () => {
    await renderApp({ path: "/cards/spending", bank: { cardPayments: [PAYMENT] } });
    expect(await screen.findByText("Biggest payments")).toBeVisible();
    expect(screen.getByText("Shopping")).toBeVisible();
  });

  it("requests a statement", async () => {
    const { user } = await renderApp({ path: "/cards/statement" });
    await press(user, "Review");
    expect(screen.getByText("Choose a date.")).toBeVisible();
  });
});
