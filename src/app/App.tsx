import { Suspense, useState } from "react";

import { notifyManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type RouterHistory, RouterProvider } from "@tanstack/react-router";

import type { BankApi } from "@/api/bankApi";
import { BankApiContext } from "@/api/BankApiContext";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { ToastProvider } from "@/ui/ToastProvider";

import { PreferencesProvider } from "./PreferencesProvider";
import { createAppRouter } from "./router";

notifyManager.setScheduler(queueMicrotask);

interface AppProps {
  readonly api: BankApi;

  readonly history?: RouterHistory;
}

export function App({ api, history }: AppProps) {
  const [{ queryClient, router }] = useState(() => createServices(api, history));

  return <Suspense><BankApiContext value={api}><QueryClientProvider client={queryClient}><LanguageProvider><PreferencesProvider><ToastProvider><RouterProvider router={router} /></ToastProvider></PreferencesProvider></LanguageProvider></QueryClientProvider></BankApiContext></Suspense>;
}

function createServices(api: BankApi, history?: RouterHistory) {
  const queryClient = new QueryClient();
  return { queryClient, router: createAppRouter({ api, queryClient }, history) };
}
