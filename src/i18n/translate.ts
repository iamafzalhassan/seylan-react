import type { Message, MessageKey } from "./message";

const STORED_KEYS: readonly MessageKey[] = ["{} to {}, {}", "{} cheques, {}", "{}, send to {}", "LKR {} over {} months", "{} reload {}", "Personal loan {}", "Gold loan {}", "{} goal", "{} wallet", "{} savings", "{} current"];

const STORED_TEXTS = STORED_KEYS.map((key) => ({ key, pattern: new RegExp(`^${key.replaceAll("{}", "(.+)")}$`) }));

export type Dictionary = Readonly<Record<string, string>>;

export function translate(dictionary: Dictionary | null, [key, ...values]: Message): string {
  const words = values.map((value) => translateText(dictionary, String(value)));
  let next = 0;
  return translateText(dictionary, key).replace(/\{(\d?)\}/g, (_, place: string) => words[place ? Number(place) - 1 : next++] ?? "");
}

export function translateText(dictionary: Dictionary | null, text: string): string {
  if (!dictionary) return text;
  return dictionary[text] ?? dictionary[text.charAt(0).toUpperCase() + text.slice(1)] ?? translateStored(dictionary, text);
}

function translateStored(dictionary: Dictionary, text: string): string {
  const stored = STORED_TEXTS.find(({ key, pattern }) => key in dictionary && pattern.test(text));
  return stored ? translate(dictionary, [stored.key, ...(stored.pattern.exec(text) ?? []).slice(1)]) : text;
}
