import type { Bank } from "./bank";

const FIRST_REF = 20_000;

export const countUp = (bank: Bank): Bank => ({ ...bank, counter: bank.counter + 1 });

export const lastRef = (bank: Bank, prefix: string): string => `${prefix}-${FIRST_REF + bank.counter}`;
