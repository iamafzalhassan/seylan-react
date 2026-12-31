import type { Bank, Settings } from "./bank";
import { updateCard } from "./cards";

export const freeze = (bank: Bank): Bank => updateSafety(updateCard(bank, { isFrozen: true }), { isFrozen: true, wasCardFrozen: bank.card.isFrozen });

export const unfreeze = (bank: Bank): Bank => updateSafety(updateCard(bank, { isFrozen: bank.safety.wasCardFrozen }), { isFrozen: false });

export const updateSafety = (bank: Bank, changes: Partial<Bank["safety"]>): Bank => ({ ...bank, safety: { ...bank.safety, ...changes } });

export const removeDevice = (bank: Bank, id: string): Bank => updateSettings(bank, { devices: bank.settings.devices.filter((device) => device.isCurrent || device.id !== id) });

export const toggleToken = (bank: Bank): Bank => updateSettings(bank, bank.settings.hasToken ? { hasToken: false, codeBy: bank.settings.codeBy === "token" ? "sms" : bank.settings.codeBy } : { hasToken: true });

export const updateSettings = (bank: Bank, changes: Partial<Settings>): Bank => ({ ...bank, settings: { ...bank.settings, ...changes } });
