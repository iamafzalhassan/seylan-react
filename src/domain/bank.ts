import * as z from "zod/mini";

const daySchema = z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/));

const activityKindSchema = z.enum(["Bill payment", "Card payment", "Cash", "Cash advance", "Currency exchange", "Deposit", "Donation", "From abroad", "Interest", "Loan", "Loan payment", "Own transfer", "QR payment", "Refund", "Salary", "Shared pot", "Standing order", "Transfer"]);

const currencySchema = z.enum(["AED", "AUD", "EUR", "GBP", "INR", "JPY", "USD"]);

const directionSchema = z.enum(["buy", "sell"]);

const intervalSchema = z.enum(["Monthly", "Weekly", "Yearly"]);

const meshSchema = z.enum(["dusk", "ember", "ink", "rose"]);

const recipientKindSchema = z.enum(["new", "own", "saved"]);

const recipientTypeSchema = z.enum(["account", "card"]);

const accountSchema = z.object({ isFixed: z.boolean(), isLinked: z.boolean(), isMinor: z.boolean(), balance: z.number(), id: z.string(), name: z.string(), number: z.string(), mesh: meshSchema });

const activitySchema = z.object({ amount: z.number(), account: z.string(), date: daySchema, name: z.string(), kind: activityKindSchema });

const billerSchema = z.object({ due: z.number(), category: z.string(), company: z.string(), dueDate: z.string(), id: z.string(), nick: z.string(), number: z.string() });

const budgetSchema = z.object({ limit: z.number(), name: z.string() });

const cardPaymentSchema = z.object({ isBilled: z.boolean(), isSplit: z.boolean(), amount: z.number(), category: z.string(), date: daySchema, id: z.string(), name: z.string() });

const cardSchema = z.object({ allowsAtm: z.boolean(), allowsOnline: z.boolean(), allowsOverseas: z.boolean(), allowsTap: z.boolean(), blocksGambling: z.boolean(), isBlocked: z.boolean(), isFrozen: z.boolean(), available: z.number(), cashLimit: z.number(), limit: z.number(), minimum: z.number(), mostPerPayment: z.number(), owed: z.number(), due: daySchema, name: z.string(), number: z.string() });

const cashCodeSchema = z.object({ amount: z.number(), account: z.string(), code: z.string(), date: daySchema, person: z.string(), ref: z.string(), status: z.enum(["Cancelled", "Ready"]) });

const chequeSchema = z.object({ amount: z.number(), date: z.string(), number: z.string(), payee: z.string(), status: z.enum(["Cleared", "In clearing", "Stopped", "Unused"]) });

const disputeSchema = z.object({ amount: z.number(), date: daySchema, name: z.string(), paidOn: daySchema, ref: z.string(), status: z.literal("In review") });

const etfPaymentSchema = z.object({ amount: z.number(), staff: z.number(), month: z.string(), ref: z.string(), status: z.literal("Paid"), type: z.string() });

const etfSchema = z.object({ drafts: z.array(z.object({ earnings: z.string(), id: z.string(), month: z.string(), staff: z.string() })), history: z.array(etfPaymentSchema), employer: z.object({ name: z.string(), number: z.string() }) });

const exchangeSchema = z.object({ other: z.number(), rate: z.number(), date: daySchema, code: currencySchema, way: directionSchema });

const goalSchema = z.object({ saved: z.number(), target: z.number(), by: daySchema, id: z.string(), name: z.string(), mesh: meshSchema });

const loanEventSchema = z.object({ amount: z.number(), date: daySchema, name: z.string(), ref: z.string(), type: z.string(), status: z.enum(["In your account", "Paid"]) });

const loanSchema = z.object({ isGold: z.boolean(), extra: z.number(), left: z.number(), rate: z.number(), total: z.number(), detail: z.string(), due: daySchema, id: z.string(), name: z.string(), number: z.string() });

const lockSchema = z.object({ amount: z.number(), account: z.string(), date: daySchema, id: z.string(), status: z.enum(["Locked", "Visit a branch"]) });

const mailSchema = z.object({ isFromBank: z.boolean(), isUnread: z.boolean(), date: daySchema, id: z.string(), subject: z.string(), text: z.string() });

const orderRunSchema = z.object({ amount: z.number(), date: daySchema, from: z.string(), name: z.string(), status: z.literal("Paid") });

const orderSchema = z.object({ amount: z.number(), bank: z.string(), end: z.string(), from: z.string(), id: z.string(), name: z.string(), next: daySchema, note: z.string(), number: z.string(), every: intervalSchema, status: z.enum(["Active", "Paused"]) });

const paymentSchema = z.object({ amount: z.number(), date: daySchema, from: z.string(), name: z.string(), ref: z.string(), group: z.enum(["Bill", "ETF", "Giving", "Government", "Reload"]), status: z.literal("Paid") });

const personSchema = z.object({ bank: z.string(), branch: z.string(), id: z.string(), name: z.string(), number: z.string(), type: recipientTypeSchema });

const planSchema = z.object({ each: z.number(), months: z.number(), paid: z.number(), date: daySchema, name: z.string(), ref: z.string() });

const pocketSchema = z.object({ isOn: z.boolean(), amount: z.number(), from: z.string(), next: daySchema, every: z.enum(["Every month", "Every week"]) });

const potSchema = z.object({ target: z.number(), id: z.string(), name: z.string(), shares: z.array(z.object({ amount: z.number(), name: z.string() })), mesh: meshSchema });

const redeemedSchema = z.object({ points: z.number(), date: daySchema, name: z.string(), ref: z.string() });

const remittanceSchema = z.object({ sent: z.number(), stage: z.number(), country: z.string(), date: daySchema, ref: z.string(), sender: z.string(), currency: currencySchema });

const requestSchema = z.object({ date: daySchema, detail: z.string(), ref: z.string(), type: z.string(), status: z.enum(["Approved", "In review"]) });

const roundUpsSchema = z.object({ isOn: z.boolean(), to: z.number(), total: z.number(), goal: z.string(), items: z.array(z.object({ amount: z.number(), date: daySchema, name: z.string() })) });

const safetySchema = z.object({ checksNames: z.boolean(), checksScams: z.boolean(), isCalling: z.boolean(), isFrozen: z.boolean(), wasCardFrozen: z.boolean(), scamFrom: z.number(), trusted: z.nullable(z.object({ from: z.number(), name: z.string() })) });

const settingsSchema = z.object({ hasToken: z.boolean(), isThreeFactor: z.boolean(), billLimit: z.number(), transferLimit: z.number(), devices: z.array(z.object({ isCurrent: z.boolean(), id: z.string(), name: z.string(), place: z.string(), when: z.string() })), questions: z.array(z.string()), alerts: z.object({ credit: z.boolean(), debit: z.boolean(), due: z.boolean(), login: z.boolean(), offers: z.boolean() }), codeBy: z.enum(["email", "sms", "token"]) });

const shopPaymentSchema = z.object({ amount: z.number(), date: daySchema, from: z.string(), name: z.string(), ref: z.string() });

const sorterSchema = z.object({ bills: z.number(), saving: z.number(), goal: z.string() });

const splitSchema = z.object({ total: z.number(), date: daySchema, id: z.string(), name: z.string(), shares: z.array(z.object({ isPaid: z.boolean(), amount: z.number(), name: z.string() })) });

const subscriptionSchema = z.object({ isOn: z.boolean(), amount: z.number(), idleDays: z.number(), id: z.string(), name: z.string(), next: daySchema });

const taskSchema = z.object({ amount: z.number(), id: z.string(), name: z.string() });

const transferSchema = z.object({ amount: z.number(), bank: z.string(), branch: z.string(), date: daySchema, from: z.string(), number: z.string(), purpose: z.string(), ref: z.string(), theirRef: z.string(), to: z.string(), yourRef: z.string(), kind: recipientKindSchema, status: z.enum(["Cancelled", "Scheduled", "Sent"]) });

const tripSchema = z.object({ usesCard: z.boolean(), wasOverseas: z.boolean(), budget: z.number(), end: daySchema, place: z.string(), start: daySchema, spent: z.array(z.object({ amount: z.number(), date: daySchema, name: z.string() })) });

const virtualCardSchema = z.object({ isFrozen: z.boolean(), isSingleUse: z.boolean(), isUsed: z.boolean(), limit: z.number(), spent: z.number(), id: z.string(), name: z.string(), number: z.string() });

const visitSchema = z.object({ branch: z.string(), date: daySchema, reason: z.string(), ref: z.string(), time: z.string() });

const walletSchema = z.object({ balance: z.number(), code: currencySchema });

export const bankSchema = z.object({ counter: z.number(), points: z.number(), customer: z.string(), abroad: z.array(remittanceSchema), accounts: z.array(accountSchema), activity: z.array(activitySchema), billers: z.array(billerSchema), budgets: z.array(budgetSchema), cardPayments: z.array(cardPaymentSchema), cheques: z.array(chequeSchema), codes: z.array(cashCodeSchema), disputes: z.array(disputeSchema), exchanges: z.array(exchangeSchema), goals: z.array(goalSchema), loanEvents: z.array(loanEventSchema), loans: z.array(loanSchema), locks: z.array(lockSchema), mail: z.array(mailSchema), orderRuns: z.array(orderRunSchema), orders: z.array(orderSchema), payments: z.array(paymentSchema), people: z.array(personSchema), plans: z.array(planSchema), pots: z.array(potSchema), redeemed: z.array(redeemedSchema), requests: z.array(requestSchema), shopPayments: z.array(shopPaymentSchema), splits: z.array(splitSchema), subscriptions: z.array(subscriptionSchema), tasks: z.array(taskSchema), transfers: z.array(transferSchema), virtualCards: z.array(virtualCardSchema), visits: z.array(visitSchema), wallets: z.array(walletSchema), card: cardSchema, etf: etfSchema, pocket: pocketSchema, roundUps: roundUpsSchema, safety: safetySchema, settings: settingsSchema, sorter: z.nullable(sorterSchema), trip: z.nullable(tripSchema) });

export type Account = z.infer<typeof accountSchema>;

export type Activity = z.infer<typeof activitySchema>;

export type ActivityKind = z.infer<typeof activityKindSchema>;

export type Bank = z.infer<typeof bankSchema>;

export type Biller = z.infer<typeof billerSchema>;

export type Card = z.infer<typeof cardSchema>;

export type CardPayment = z.infer<typeof cardPaymentSchema>;

export type CashCode = z.infer<typeof cashCodeSchema>;

export type Cheque = z.infer<typeof chequeSchema>;

export type Currency = z.infer<typeof currencySchema>;

export type Direction = z.infer<typeof directionSchema>;

export type Dispute = z.infer<typeof disputeSchema>;

export type Exchange = z.infer<typeof exchangeSchema>;

export type Goal = z.infer<typeof goalSchema>;

export type Interval = z.infer<typeof intervalSchema>;

export type Loan = z.infer<typeof loanSchema>;

export type LoanEvent = z.infer<typeof loanEventSchema>;

export type Lock = z.infer<typeof lockSchema>;

export type Mail = z.infer<typeof mailSchema>;

export type Mesh = z.infer<typeof meshSchema>;

export type Order = z.infer<typeof orderSchema>;

export type Payment = z.infer<typeof paymentSchema>;

export type Person = z.infer<typeof personSchema>;

export type Plan = z.infer<typeof planSchema>;

export type Pot = z.infer<typeof potSchema>;

export type RecipientKind = z.infer<typeof recipientKindSchema>;

export type RecipientType = z.infer<typeof recipientTypeSchema>;

export type Remittance = z.infer<typeof remittanceSchema>;

export type Settings = z.infer<typeof settingsSchema>;

export type ShopPayment = z.infer<typeof shopPaymentSchema>;

export type Split = z.infer<typeof splitSchema>;

export type Transfer = z.infer<typeof transferSchema>;

export type Trip = z.infer<typeof tripSchema>;

export type VirtualCard = z.infer<typeof virtualCardSchema>;

export type Visit = z.infer<typeof visitSchema>;

export type Wallet = z.infer<typeof walletSchema>;

export const findAccount = (bank: Bank, id: string): Account | undefined => bank.accounts.find((account) => account.id === id);

export const accountName = (bank: Bank, id: string): string => findAccount(bank, id)?.name ?? "Unlinked account";

export const isPayer = (account: Account): boolean => !account.isFixed && !account.isLinked && !account.isMinor;

export const isShopPayer = (account: Account): boolean => !account.isFixed && !account.isMinor;

export const isReceiver = (account: Account): boolean => !account.isFixed && !account.isLinked;
