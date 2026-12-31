import { beforeEach, describe, expect, it, vi } from "vitest";

import { bankSchema, findAccount } from "@/domain/bank";
import { makeDraft } from "@/test/makeBank";

import { createBankApi, STORE_KEY } from "./bankApi";
import { createSeed } from "./seed";

const TODAY = "2026-12-31";

const createApi = () => createBankApi({ latency: 0, getToday: () => TODAY });

beforeEach(() => sessionStorage.clear());

describe("the in-process bank", () => {
  it("starts with valid demo data", () => {
    expect(bankSchema.safeParse(createSeed(TODAY)).success).toBe(true);
  });

  it("keeps a transfer after a reload", async () => {
    await createApi().sendTransfer(makeDraft({ amount: "250.75" }));
    const bank = await createApi().getBank();
    expect(findAccount(bank, "salary")?.balance).toBe(384000);
    expect(bank.transfers[0]).toMatchObject({ amount: 250.75, date: TODAY, status: "Sent" });
  });

  it.each(["not json", "{\"accounts\":[]}"])("starts again when the stored data is broken: %s", async (stored) => {
    sessionStorage.setItem(STORE_KEY, stored);
    expect(await createApi().getBank()).toEqual(createSeed(TODAY));
  });

  it("rejects a transfer that breaks the rules and stores nothing", async () => {
    const api = createApi();
    await expect(api.sendTransfer(makeDraft({ amount: "900,000" }))).rejects.toThrow("Transfer refused");
    expect(sessionStorage.getItem(STORE_KEY)).toBeNull();
  });

  it("forgets everything on sign-out", async () => {
    const api = createApi();
    await api.sendTransfer(makeDraft());
    api.signOut();
    expect(await api.getBank()).toEqual(createSeed(TODAY));
  });

  it("remembers changes when the browser blocks storage", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Blocked");
    });
    const api = createApi();
    await api.sendTransfer(makeDraft({ amount: "100" }));
    await api.sendTransfer(makeDraft({ amount: "100" }));
    expect((await api.getBank()).transfers.filter(({ amount, date }) => amount === 100 && date === TODAY)).toHaveLength(2);
    vi.restoreAllMocks();
  });
});
