const MAX_DIGITS = 12;

const MONEY = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

interface TypedMoney {
  readonly caret: number;

  readonly text: string;
}

export const digitsOf = (typed: string): string => typed.replace(/[\s,-]/g, "");

export const formatMoney = (amount: number): string => MONEY.format(amount);

export function formatTyping(typed: string, caret: number): TypedMoney {
  const text = addCommas(typed);
  const digitsBefore = Math.min(withoutCommas(addCommas(typed.slice(0, caret))).length, withoutCommas(text).length);
  return { caret: caretAfter(text, digitsBefore), text };
}

function addCommas(typed: string): string {
  const [whole = "", ...rest] = typed.replace(/[^\d.]/g, "").split(".");
  const units = whole.replace(/^0+(?=\d)/, "").slice(0, MAX_DIGITS).replace(/\B(?=(\d{3})+$)/g, ",");
  return rest.length ? `${units || "0"}.${rest.join("").slice(0, 2)}` : units;
}

function caretAfter(text: string, digitCount: number): number {
  let caret = 0;
  for (let passed = 0; passed < digitCount; caret += 1) if (text[caret] !== ",") passed += 1;
  return caret;
}

export const initialsOf = (name: string): string => name.split(/\s+/).filter(Boolean).filter((_, i, parts) => i === 0 || i === parts.length - 1).map((part) => part.charAt(0)).join("").toUpperCase();

export const maskNumber = (number: string): string => /\d/.test(number) ? `•••• ${number.slice(-4)}` : number;

export const roundCents = (amount: number): number => Math.round(amount * 100) / 100;

export const totalOf = (items: readonly { readonly amount: number }[]): number => roundCents(items.reduce((sum, { amount }) => sum + amount, 0));

export const toNumber = (typed: string): number => Number(withoutCommas(typed)) || 0;

const withoutCommas = (text: string): string => text.replace(/,/g, "");
