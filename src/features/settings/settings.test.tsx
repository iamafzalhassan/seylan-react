import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { makeBank } from "@/test/makeBank";
import { renderApp } from "@/test/renderApp";
import { expectBank, passCode, press } from "@/test/steps";

const DEVICES = [{ isCurrent: true, id: "d1", name: "Chrome on Windows", place: "Colombo", when: "Now" }, { isCurrent: false, id: "d2", name: "Old phone", place: "Kandy", when: "Last week" }];

afterEach(() => localStorage.clear());

describe("Profile", () => {
  it("shows made-up details", async () => {
    await renderApp({ path: "/settings/profile" });
    expect(await screen.findByText("Personal details")).toBeVisible();
    expect(screen.getByText("afzal@example.com")).toBeVisible();
  });
});

describe("Password", () => {
  it("checks the new one before changing it", async () => {
    const { user } = await renderApp({ path: "/settings/password" });
    await user.type(await screen.findByLabelText("Current password"), "Old-pass1");
    await user.type(screen.getByLabelText("New password"), "short");
    await user.type(screen.getByLabelText("New password again"), "other");
    await press(user, "Change password");
    expect(screen.getByText("Use 8 or more characters, with a capital, a small letter and a number.")).toBeVisible();
    expect(screen.getByText("The two passwords don’t match.")).toBeVisible();
    await user.clear(screen.getByLabelText("New password"));
    await user.type(screen.getByLabelText("New password"), "Better-pass2");
    await user.clear(screen.getByLabelText("New password again"));
    await user.type(screen.getByLabelText("New password again"), "Better-pass2");
    await press(user, "Change password");
    await passCode(user);
    expect(await screen.findByRole("heading", { name: "Password changed" })).toBeVisible();
    expect(screen.queryByText("Better-pass2")).not.toBeInTheDocument();
  });
});

describe("Security questions", () => {
  it("needs two different questions", async () => {
    const { api, user } = await renderApp({ path: "/settings/questions" });
    await user.selectOptions(await screen.findByLabelText("First question"), "What was your first job?");
    await user.selectOptions(screen.getByLabelText("Second question"), "What was your first job?");
    for (const answer of screen.getAllByLabelText("Your answer")) await user.type(answer, "made up");
    await press(user, "Save questions");
    expect(screen.getByText("Choose a different question.")).toBeVisible();
    await user.selectOptions(screen.getByLabelText("Second question"), "What was your first school?");
    await press(user, "Save questions");
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.settings.questions).toEqual(["What was your first job?", "What was your first school?"]));
  });
});

describe("Codes and sign-in", () => {
  it("sets up the soft token before it can be chosen", async () => {
    const { api, user } = await renderApp({ path: "/settings/codes" });
    expect(await screen.findByRole("radio", { name: /Soft token/ })).toBeDisabled();
    await press(user, "Set up");
    await passCode(user);
    expect(await screen.findByRole("radio", { name: /Soft token/ })).toBeEnabled();
    await user.click(screen.getByRole("radio", { name: /Email/ }));
    expect(screen.getByRole("radio", { name: /SMS/ })).toBeChecked();
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.settings).toMatchObject({ hasToken: true, codeBy: "email" }));
  });
});

describe("Limits", () => {
  it("keeps under the most allowed", async () => {
    const { api, user } = await renderApp({ path: "/settings/limits" });
    const limit = await screen.findByLabelText("Transfers to other people, each day");
    await user.clear(limit);
    await user.type(limit, "2000000");
    await press(user, "Save limits");
    expect(screen.getByText("Choose LKR 1,000,000 or less.")).toBeVisible();
    await user.clear(limit);
    await user.type(limit, "300000");
    await press(user, "Save limits");
    await passCode(user);
    await expectBank(api, (bank) => expect(bank.settings.transferLimit).toBe(300000));
  });
});

describe("Alerts and devices", () => {
  it("saves an alert", async () => {
    const { api, user } = await renderApp({ path: "/settings/alerts" });
    await user.click(await screen.findByRole("switch", { name: /Offers/ }));
    await expectBank(api, (bank) => expect(bank.settings.alerts.offers).toBe(true));
  });

  it("removes another device but not this one", async () => {
    const { api, user } = await renderApp({ path: "/settings/devices", bank: { settings: { ...makeBank().settings, devices: DEVICES } } });
    expect(await screen.findByText("This device")).toBeVisible();
    await press(user, "Remove");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" }));
    await expectBank(api, (bank) => expect(bank.settings.devices).toHaveLength(1));
  });
});

describe("Simple view", () => {
  it("swaps the menu and the home page without a reload", async () => {
    const { user } = await renderApp({ path: "/settings/simple" });
    await user.click(await screen.findByRole("switch"));
    expect(screen.queryByRole("link", { name: "Loans" })).not.toBeInTheDocument();
    const [link] = screen.getAllByRole("link", { name: "Home" });
    await user.click(link ?? document.body);
    expect(await screen.findByRole("heading", { level: 1, name: /Afzal/ })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "News" })).not.toBeInTheDocument();
  });
});
