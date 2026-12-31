import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf, makeBank } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

const dialog = () => within(screen.getByRole("dialog"));

describe("Money lock", () => {
  it("locks money away and gives it back after a visit", async () => {
    const { api, user } = await renderApp({ path: "/safety/lock" });
    await press(user, "Lock money");
    await user.type(dialog().getByLabelText("Amount, in LKR"), "4000");
    await user.click(dialog().getByRole("button", { name: "Lock it" }));
    await expectBank(api, (bank) => expect(balanceOf(bank, "salary")).toBe(96000));
    await press(user, "Unlock");
    await press(user, "Ask to unlock");
    await press(user, "Pretend I visited");
    expect(await screen.findByText("Nothing locked")).toBeVisible();
    await expectBank(api, (bank) => expect(balanceOf(bank, "salary")).toBe(100000));
  });
});

describe("Freeze everything", () => {
  it("stops all payments and undoes it with a code", async () => {
    const { api, user } = await renderApp({ path: "/safety/freeze" });
    await press(user, "Freeze everything");
    await press(user, "Freeze now");
    expect(await screen.findByRole("heading", { name: "Everything is frozen" })).toBeVisible();
    await expectBank(api, (bank) => expect([bank.safety.isFrozen, bank.card.isFrozen]).toEqual([true, true]));
    await press(user, "Unfreeze");
    await passCode(user);
    await expectBank(api, (bank) => expect([bank.safety.isFrozen, bank.card.isFrozen]).toEqual([false, false]));
  });
});

describe("Payment checks", () => {
  it("saves the checks", async () => {
    const { api, user } = await renderApp({ path: "/safety/checks" });
    await user.click(await screen.findByRole("switch", { name: /Scam check/ }));
    await user.selectOptions(screen.getByLabelText("Check first payments from"), "50000");
    await expectBank(api, (bank) => expect(bank.safety).toMatchObject({ checksScams: false, scamFrom: 50000 }));
  });
});

describe("Trusted person", () => {
  it("adds one", async () => {
    const { api, user } = await renderApp({ path: "/safety/trusted" });
    await user.click(await screen.findByRole("radio", { name: /Kasun Silva/ }));
    await press(user, "Add trusted person");
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.safety.trusted).toEqual({ from: 50000, name: "Kasun Silva" }));
    await press(user, "See trusted person");
    expect(await screen.findByRole("heading", { name: "Kasun Silva" })).toBeVisible();
  });

  it("needs a code and their yes to remove one", async () => {
    const { api, user } = await renderApp({ path: "/safety/trusted", bank: { safety: { ...makeBank().safety, trusted: { from: 50000, name: "Kasun Silva" } } } });
    await press(user, "Remove");
    await passCode(user);
    await press(user, /approve/i);
    expect(await screen.findByText("Who do you trust?")).toBeVisible();
    await expectBank(api, (bank) => expect(bank.safety.trusted).toBeNull());
  });
});

describe("Is this call real?", () => {
  it("answers for a pretend call", async () => {
    const { user } = await renderApp({ path: "/safety/call" });
    expect(await screen.findByText("We’re not calling you right now")).toBeVisible();
    await user.click(screen.getByRole("switch"));
    expect(await screen.findByText("Yes, we’re calling you now")).toBeVisible();
  });
});
