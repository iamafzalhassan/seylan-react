import { accountName, type Bank, findAccount, type Payment, type ShopPayment, type Transfer } from "@/domain/bank";
import type { Row } from "@/features/form/fields";

import type { Receipt } from "./ReceiptDialog";

export const paymentReceipt = (bank: Bank, { amount, date, from, name, ref, group, status }: Payment): Receipt => ({ amount, date, ref, rows: [{ name: "Paid to", value: name }, { name: "Type", value: group }, accountRow(bank, from)], status });

export const shopReceipt = (bank: Bank, { amount, date, from, name, ref }: ShopPayment): Receipt => ({ amount, date, ref, rows: [{ name: "Paid to", value: name }, { name: "Type", value: "QR payment" }, accountRow(bank, from)], status: "Paid" });

export const transferReceipt = (current: Bank, { amount, bank, branch, date, from, number, purpose, ref, status, theirRef, to, yourRef }: Transfer): Receipt => ({ amount, date, ref, rows: [accountRow(current, from), { detail: number, name: "To", value: to }, { detail: branch, name: "Bank", value: bank }, { name: "Purpose", value: purpose }, { isTyped: true, name: "Reference they’ll see", value: theirRef }, { isTyped: true, name: "Your reference", value: yourRef }], status });

const accountRow = (bank: Bank, id: string): Row => ({ detail: findAccount(bank, id)?.number, name: "From", value: accountName(bank, id) });
