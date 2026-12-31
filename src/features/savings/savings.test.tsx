import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { balanceOf } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, pickDay, press } from "@/test/steps";

const POT = { target: 10000, id: "w1", name: "Family trip", shares: [{ amount: 500, name: "You" }, { amount: 900, name: "Kasun Silva" }], mesh: "rose" } as const;

const dialog = () => within(screen.getByRole("dialog"));

describe("Savings goals", () => {
  it("creates a goal from an idea", async () => {
    const { api, user } = await renderApp({ path: "/savings/goals" });
    await press(user, "New goal");
    await user.click(dialog().getByRole("button", { name: "Wedding" }));
    await user.type(dialog().getByLabelText("Target, in LKR"), "50000");
    await user.click(dialog().getByRole("button", { name: "Create goal" }));
    expect(dialog().getByText("Choose a date.")).toBeVisible();
    await pickDay(user, "Finish by", "31 January 2027");
    await user.click(dialog().getByRole("button", { name: "Create goal" }));
    await expectBank(api, (bank) => expect(bank.goals.at(-1)).toMatchObject({ target: 50000, name: "Wedding" }));
  });

  it("adds money, but never takes out more than was saved", async () => {
    const { api, user } = await renderApp({ path: "/savings/goals" });
    await press(user, "Add money");
    await user.type(dialog().getByLabelText("Amount, in LKR"), "500");
    await user.click(dialog().getByRole("button", { name: "Add money" }));
    await expectBank(api, (bank) => expect([bank.goals[0]?.saved, balanceOf(bank, "salary")]).toEqual([1500, 99500]));
    await press(user, "Take out");
    await user.type(dialog().getByLabelText("Amount, in LKR"), "9000");
    await user.click(dialog().getByRole("button", { name: "Take out" }));
    expect(dialog().getByText("You can move up to LKR 1,500.00.")).toBeVisible();
  });

  it("closes a goal and returns the money", async () => {
    const { api, user } = await renderApp({ path: "/savings/goals" });
    await press(user, "Close Trip");
    await user.click(dialog().getByRole("button", { name: "Close goal" }));
    expect(await screen.findByText("No goals yet")).toBeVisible();
    await expectBank(api, (bank) => expect(balanceOf(bank, "salary")).toBe(101000));
  });
});

describe("Pocket money", () => {
  it("pays a finished task to the child and pauses the plan", async () => {
    const { api, user } = await renderApp({ path: "/savings/pocket" });
    await press(user, "Done, pay it");
    await expectBank(api, (bank) => expect([balanceOf(bank, "minor"), bank.tasks.length]).toEqual([5200, 0]));
    const wasOn = (await api.getBank()).pocket.isOn;
    await user.click(screen.getByRole("switch"));
    await expectBank(api, (bank) => expect(bank.pocket.isOn).toBe(!wasOn));
  });

  it("changes the amount", async () => {
    const { api, user } = await renderApp({ path: "/savings/pocket" });
    await press(user, "Change");
    await user.clear(dialog().getByLabelText("Amount, in LKR"));
    await user.type(dialog().getByLabelText("Amount, in LKR"), "750");
    await user.click(dialog().getByRole("button", { name: "Save changes" }));
    await expectBank(api, (bank) => expect(bank.pocket.amount).toBe(750));
  });
});

describe("Round-ups", () => {
  it("turns on and shows an example", async () => {
    const { api, user } = await renderApp({ path: "/savings/roundups" });
    await user.click(await screen.findByRole("switch", { name: /Round up my payments/ }));
    expect(screen.getByText("Round-ups are on")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Round up to the next"), "500");
    await expectBank(api, (bank) => expect(bank.roundUps).toMatchObject({ isOn: true, to: 500 }));
  });

  it("asks for a goal first", async () => {
    await renderApp({ path: "/savings/roundups", bank: { goals: [] } });
    expect(await screen.findByText("Create a goal first")).toBeVisible();
  });
});

describe("Shared pots", () => {
  it("starts a pot and leaves one with your share back", async () => {
    const { api, user } = await renderApp({ path: "/savings/shared", bank: { pots: [{ ...POT, shares: [...POT.shares] }] } });
    await press(user, "New shared pot");
    await user.type(dialog().getByLabelText("Pot name"), "House");
    await user.type(dialog().getByLabelText("Target, in LKR"), "9000");
    await user.click(dialog().getByRole("button", { name: "Create pot" }));
    expect(dialog().getByText("Choose at least one person.")).toBeVisible();
    await user.click(dialog().getByRole("checkbox", { name: "Kasun Silva" }));
    await user.click(dialog().getByRole("button", { name: "Create pot" }));
    await expectBank(api, (bank) => expect(bank.pots).toHaveLength(2));
    await user.click(screen.getAllByRole("button", { name: "Leave" })[0] ?? document.body);
    await user.click(dialog().getByRole("button", { name: "Leave pot" }));
    await expectBank(api, (bank) => expect([bank.pots.length, balanceOf(bank, "salary")]).toEqual([1, 100500]));
  });
});
