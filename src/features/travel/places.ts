import type { Currency } from "@/domain/bank";

export const PLACES: readonly Place[] = [{ help: "112", name: "India", zone: "Asia/Kolkata", code: "INR" }, { help: "999", name: "United Arab Emirates", zone: "Asia/Dubai", code: "AED" }, { help: "999", name: "United Kingdom", zone: "Europe/London", code: "GBP" }, { help: "000", name: "Australia", zone: "Australia/Sydney", code: "AUD" }, { help: "110", name: "Japan", zone: "Asia/Tokyo", code: "JPY" }, { help: "112", name: "France", zone: "Europe/Paris", code: "EUR" }, { help: "911", name: "United States", zone: "America/New_York", code: "USD" }];

interface Place {
  readonly help: string;
  readonly name: string;
  readonly zone: string;

  readonly code: Currency;
}
