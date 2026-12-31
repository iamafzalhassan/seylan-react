import type { MessageKey } from "@/i18n/message";

import { MENU, type MenuLink } from "./menu";

const SERVICES: readonly Service[] = MENU.flatMap(({ path, aliases, items, name }): readonly Service[] => items.length ? [...items, ...aliases].map((link) => ({ ...link, group: name })) : [{ path, group: null, name }]);

interface Service extends MenuLink {
  readonly group: MessageKey | null;
}

export function findServices(query: string, wordsFor: (text: string) => string): readonly Service[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hasAll = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  const found = SERVICES.filter(({ group, name }) => hasAll(`${wordsFor(name)} ${wordsFor(group ?? "")}`));
  return [...found.filter(({ name }) => hasAll(wordsFor(name))), ...found.filter(({ name }) => !hasAll(wordsFor(name)))];
}
