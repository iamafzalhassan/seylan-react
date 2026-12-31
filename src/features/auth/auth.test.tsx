import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderApp } from "@/test/renderApp";
import { expectBank, press } from "@/test/steps";

describe("Sign in", () => {
  it("opens the site with locked details and leads home in two steps", async () => {
    const { user } = await renderApp({ path: "/" });
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeVisible();
    expect(screen.getByLabelText("User name")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("Password")).toHaveAttribute("readonly");
    await press(user, "Continue");
    expect(await screen.findByLabelText("What is your pet’s name?")).toHaveFocus();
    await press(user, "Back");
    expect(await screen.findByLabelText("User name")).toHaveFocus();
    await press(user, "Continue");
    await press(user, "Sign in");
    expect(await screen.findByRole("heading", { level: 1, name: /Afzal/ })).toBeVisible();
  });

  it("shows the password and the site’s own notes", async () => {
    const { user } = await renderApp({ path: "/" });
    await press(user, "Show password");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    await press(user, "Terms");
    expect(within(screen.getByRole("dialog")).getByText("Everything here is made up, and no real money moves.")).toBeVisible();
  });

  it("starts again from the first balances after signing out", async () => {
    const { api, user } = await renderApp({ path: "/home", bank: { points: 1 } });
    await press(user, "Your account menu");
    await user.click(screen.getByRole("link", { name: "Sign out" }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeVisible();
    await expectBank(api, (bank) => expect(bank.points).not.toBe(1));
  });
});

describe("Register", () => {
  it("goes through three steps and needs the terms accepted", async () => {
    const { user } = await renderApp({ path: "/register" });
    expect(await screen.findByText("Step 1 of 3")).toBeVisible();
    await press(user, "Continue");
    expect(screen.getByText("Step 2 of 3")).toBeVisible();
    expect(screen.getByLabelText("Account type")).toHaveFocus();
    await user.click(screen.getByLabelText("Passport"));
    expect(screen.getByLabelText("Passport number")).toHaveValue("N0000000");
    await press(user, "Continue");
    await press(user, "Register");
    expect(screen.getByText("Accept the terms to continue.")).toBeVisible();
    await user.click(screen.getByLabelText("I accept the terms and conditions"));
    await press(user, "Register");
    expect(await screen.findByRole("heading", { name: "You’re registered" })).toHaveFocus();
  });
});

describe("Recover", () => {
  it("goes back a step and finishes", async () => {
    const { user } = await renderApp({ path: "/recover" });
    await press(user, "Continue");
    await press(user, "Back");
    expect(screen.getByText("Step 1 of 2")).toBeVisible();
    await press(user, "Continue");
    await press(user, "Continue");
    expect(await screen.findByRole("heading", { name: "Request received" })).toHaveFocus();
  });
});

describe("Wrong address", () => {
  it("says so and leads back", async () => {
    await renderApp({ path: "/nothing/here" });
    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeVisible();
    expect(screen.getAllByRole("link", { name: "Back to sign in" }).at(-1)).toHaveAttribute("href", "/");
  });

  it("opens the first page of a section", async () => {
    await renderApp({ path: "/loans" });
    expect(await screen.findByRole("heading", { level: 1, name: "Your loans" })).toBeVisible();
  });
});
