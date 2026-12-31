import type { PickItem } from "@/features/form/fields";

export interface Shop extends PickItem {
  readonly bill: number;
}

export const SHOPS: readonly Shop[] = [{ bill: 0, detail: "Colombo 5", icon: "bill", id: "grocery", name: "Corner Grocery" }, { bill: 1850, detail: "Bill for LKR 1,850", icon: "bill", id: "kottu", name: "Kottu House" }, { bill: 2460, detail: "Bill for LKR 2,460", icon: "bill", id: "pharmacy", name: "City Pharmacy" }, { bill: 0, detail: "You enter the fare", icon: "bill", id: "tuk", name: "Three-wheeler ride" }];

export const findShop = (id: string): Shop | undefined => SHOPS.find((shop) => shop.id === id);

export const demoCode = (parts: string): string => `Seylan concept demo, not a real payment; ${parts}`;
