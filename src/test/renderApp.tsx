import { createMemoryHistory } from "@tanstack/react-router";
import { act, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { createBankApi, STORE_KEY } from "@/api/bankApi";
import { App } from "@/app/App";
import "@/app/AppShell";
import type { Bank } from "@/domain/bank";

import { makeBank } from "./makeBank";

interface RenderOptions {
  readonly path?: string;

  readonly bank?: Partial<Bank>;
}

export async function renderApp({ path = "/transfers/send", bank }: RenderOptions = {}) {
  sessionStorage.setItem(STORE_KEY, JSON.stringify(makeBank(bank)));
  const api = createBankApi({ latency: 0 });
  await act(async () => {
    render(<App api={api} history={createMemoryHistory({ initialEntries: [path] })} />);
    await Promise.resolve();
  });
  return { api, user: userEvent.setup({ delay: null }) };
}
