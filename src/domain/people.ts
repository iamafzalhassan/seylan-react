import type { Message } from "@/i18n/message";

import type { Bank, Person } from "./bank";
import { HOME_BANK } from "./draft";
import { digitsOf } from "./money";
import { countUp } from "./refs";

export type PersonInput = Omit<Person, "id">;

type PersonProblems = Readonly<Partial<Record<keyof PersonInput, Message>>>;

export const findPeople = (bank: Bank, query: string): readonly Person[] => bank.people.filter((person) => `${person.name} ${person.bank} ${person.number}`.toLowerCase().includes(query.trim().toLowerCase()));

export function personProblems(bank: Bank, person: PersonInput, id?: string): PersonProblems {
  const number = digitsOf(person.number);
  const isSaved = bank.people.some((item) => item.number === number && item.id !== id);
  const problems: Partial<Record<keyof PersonInput, Message>> = {};
  if (person.bank !== HOME_BANK && !person.branch.trim()) problems.branch = ["Enter the branch."];
  if (!person.name.trim()) problems.name = ["Enter a {}.", "name"];
  if (!/^\d{6,19}$/.test(number)) problems.number = ["Enter {} to {} digits.", 6, 19];
  if (!problems.number && isSaved) problems.number = ["You’ve already saved this account."];
  return problems;
}

export const removePerson = (bank: Bank, id: string): Bank => ({ ...bank, people: bank.people.filter((person) => person.id !== id) });

export function savePerson(bank: Bank, person: PersonInput, id?: string): Bank {
  if (Object.keys(personProblems(bank, person, id)).length) throw new Error("Beneficiary refused");
  const clean = { ...person, branch: person.bank === HOME_BANK ? "" : person.branch.trim(), name: person.name.trim(), number: digitsOf(person.number) };
  if (id) return { ...bank, people: bank.people.map((item) => item.id === id ? { ...clean, id } : item) };
  const next = countUp(bank);
  return { ...next, people: [...next.people, { ...clean, id: `p${next.counter}` }] };
}

export const namesOf = (bank: Bank, ids: readonly string[]): readonly string[] => bank.people.filter(({ id }) => ids.includes(id)).map(({ name }) => name);
