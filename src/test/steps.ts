import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect } from "vitest";

import { type BankApi } from "@/api/bankApi";
import type { Bank } from "@/domain/bank";

export const press = async (user: UserEvent, name: RegExp | string): Promise<void> => user.click(await screen.findByRole("button", { name }));

export async function pickDay(user: UserEvent, label: string, day: string): Promise<void> {
  const trigger = screen.getByLabelText(new RegExp(`^${label}, `));
  const picker = trigger.closest("div")?.nextElementSibling;
  if (!(picker instanceof HTMLElement)) throw new Error(`No picker for ${label}`);
  fireEvent(picker, Object.assign(new Event("toggle"), { newState: "open" }));
  await user.click(await within(picker).findByRole("button", { hidden: true, name: new RegExp(day) }));
}

export async function passCode(user: UserEvent): Promise<void> {
  await user.type(await screen.findByLabelText("One-time code"), "123456");
  await press(user, "Confirm");
}

export async function expectBank(api: BankApi, check: (bank: Bank) => void): Promise<void> {
  await waitFor(async () => check(await api.getBank()));
  expect.hasAssertions();
}
