import { createContext, use } from "react";

import { type BankApi, createBankApi } from "./bankApi";

export const BankApiContext = createContext<BankApi>(createBankApi());

export const useBankApi = (): BankApi => use(BankApiContext);
