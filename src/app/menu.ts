import type { MessageKey } from "@/i18n/message";
import type { IconName } from "@/ui/Icon";

export interface MenuLink {
  readonly name: MessageKey;

  readonly path: string;
}

export interface MenuGroup {
  readonly path: string;

  readonly aliases: readonly MenuLink[];
  readonly items: readonly MenuLink[];

  readonly icon: IconName;

  readonly name: MessageKey;
}

interface SimpleLink extends MenuLink {
  readonly icon: IconName;
}

const HOME: MenuGroup = { path: "/home", aliases: [], items: [], icon: "home", name: "Home" };

const ACCOUNTS: MenuGroup = { path: "/accounts", aliases: [{ name: "Last debit and credit", path: "/accounts/history" }, { name: "Open a fixed deposit", path: "/accounts/open" }, { name: "Download a statement", path: "/accounts/history" }, { name: "Link another bank", path: "/accounts/linked" }, { name: "Visa letter", path: "/accounts/letters" }, { name: "Tax certificate", path: "/accounts/letters" }, { name: "Remittance", path: "/accounts/abroad" }], items: [{ name: "Balances", path: "/accounts/balances" }, { name: "Account history", path: "/accounts/history" }, { name: "Other banks", path: "/accounts/linked" }, { name: "Money from abroad", path: "/accounts/abroad" }, { name: "Letters and certificates", path: "/accounts/letters" }, { name: "Open an account", path: "/accounts/open" }, { name: "Your requests", path: "/accounts/requests" }], icon: "wallet", name: "Accounts" };

const TRANSFERS: MenuGroup = { path: "/transfers", aliases: [{ name: "Create a standing order", path: "/transfers/new-standing" }, { name: "Transfer between my accounts", path: "/transfers/send" }, { name: "CEFTS and SLIPS transfers", path: "/transfers/send" }], items: [{ name: "Send money", path: "/transfers/send" }, { name: "Beneficiaries", path: "/transfers/beneficiaries" }, { name: "Transfer history", path: "/transfers/history" }, { name: "Scheduled transfers", path: "/transfers/scheduled" }, { name: "Standing orders", path: "/transfers/standing" }], icon: "send", name: "Transfers" };

const QR: MenuGroup = { path: "/qr", aliases: [{ name: "LankaQR", path: "/qr/scan" }, { name: "Cardless ATM withdrawal", path: "/qr/cash" }, { name: "Ask for money", path: "/qr/mine" }], items: [{ name: "Scan to pay", path: "/qr/scan" }, { name: "Your QR code", path: "/qr/mine" }, { name: "Split a bill", path: "/qr/split" }, { name: "Cash without a card", path: "/qr/cash" }], icon: "qr", name: "QR and cash" };

const SAVINGS: MenuGroup = { path: "/savings", aliases: [{ name: "Avurudu savings", path: "/savings/goals" }, { name: "Children’s allowance", path: "/savings/pocket" }], items: [{ name: "Savings goals", path: "/savings/goals" }, { name: "Pocket money", path: "/savings/pocket" }, { name: "Round-ups", path: "/savings/roundups" }, { name: "Shared pots", path: "/savings/shared" }], icon: "target", name: "Savings" };

const PLANNING: MenuGroup = { path: "/planning", aliases: [{ name: "Left on payday", path: "/planning/forecast" }, { name: "Split my salary", path: "/planning/payday" }], items: [{ name: "Bill forecast", path: "/planning/forecast" }, { name: "Payday sorter", path: "/planning/payday" }, { name: "Year in review", path: "/planning/year" }, { name: "Ask your bank", path: "/planning/ask" }], icon: "chart", name: "Planning" };

const BILLS: MenuGroup = { path: "/bills", aliases: [{ name: "Electricity bill", path: "/bills/pay" }, { name: "Water bill", path: "/bills/pay" }, { name: "GovPay", path: "/bills/government" }, { name: "Traffic fine", path: "/bills/government" }, { name: "Income tax", path: "/bills/government" }, { name: "Passport fee", path: "/bills/government" }, { name: "Donate to charity", path: "/bills/giving" }], items: [{ name: "Pay a bill", path: "/bills/pay" }, { name: "Pay several bills", path: "/bills/bulk" }, { name: "Mobile reload", path: "/bills/reload" }, { name: "Saved billers", path: "/bills/billers" }, { name: "Government payments", path: "/bills/government" }, { name: "ETF payments", path: "/bills/etf" }, { name: "Giving", path: "/bills/giving" }, { name: "Payment history", path: "/bills/history" }], icon: "bill", name: "Bills and government" };

const CARDS: MenuGroup = { path: "/cards", aliases: [{ name: "Freeze card", path: "/cards/card" }, { name: "Unbilled transactions", path: "/cards/transactions" }, { name: "Block gambling", path: "/cards/controls" }, { name: "Single-use card", path: "/cards/virtual" }], items: [{ name: "Your card", path: "/cards/card" }, { name: "Card transactions", path: "/cards/transactions" }, { name: "Pay card bill", path: "/cards/pay" }, { name: "Pay in instalments", path: "/cards/instalments" }, { name: "Reward points", path: "/cards/rewards" }, { name: "Spending", path: "/cards/spending" }, { name: "Virtual cards", path: "/cards/virtual" }, { name: "Subscriptions", path: "/cards/subscriptions" }, { name: "Card controls", path: "/cards/controls" }, { name: "Cash advance", path: "/cards/advance" }, { name: "Request a statement", path: "/cards/statement" }, { name: "Lost or stolen card", path: "/cards/lost" }], icon: "card", name: "Cards" };

const TRAVEL: MenuGroup = { path: "/travel", aliases: [{ name: "Buy dollars", path: "/travel/exchange" }], items: [{ name: "Currency wallets", path: "/travel/wallets" }, { name: "Exchange money", path: "/travel/exchange" }, { name: "Travel mode", path: "/travel/trip" }], icon: "plane", name: "Travel and currency" };

const LOANS: MenuGroup = { path: "/loans", aliases: [{ name: "Pawning top-up", path: "/loans/gold" }, { name: "Pawning part payment", path: "/loans/gold" }], items: [{ name: "Your loans", path: "/loans/loans" }, { name: "Gold loans", path: "/loans/gold" }, { name: "Borrow against a deposit", path: "/loans/deposit" }, { name: "Loan calculator", path: "/loans/calculator" }, { name: "Loan history", path: "/loans/history" }], icon: "coins", name: "Loans" };

const SERVICES: MenuGroup = { path: "/services", aliases: [{ name: "Cheque book request", path: "/services/cheques" }, { name: "Stop a cheque", path: "/services/cheques" }, { name: "Exchange rates", path: "/services/rates" }, { name: "Interest rates", path: "/services/rates" }, { name: "Poya days and holidays", path: "/services/calendar" }], items: [{ name: "Cheques", path: "/services/cheques" }, { name: "Budget", path: "/services/budget" }, { name: "Rates and converter", path: "/services/rates" }, { name: "Bank calendar", path: "/services/calendar" }, { name: "Branches and ATMs", path: "/services/branches" }, { name: "Book a visit", path: "/services/visit" }, { name: "Dispute a payment", path: "/services/dispute" }, { name: "Messages", path: "/services/messages" }, { name: "Help", path: "/services/help" }], icon: "grid", name: "Services" };

const SAFETY: MenuGroup = { path: "/safety", aliases: [{ name: "Scam check", path: "/safety/checks" }, { name: "Name check", path: "/safety/checks" }], items: [{ name: "Money lock", path: "/safety/lock" }, { name: "Freeze everything", path: "/safety/freeze" }, { name: "Payment checks", path: "/safety/checks" }, { name: "Trusted person", path: "/safety/trusted" }, { name: "Is this call real?", path: "/safety/call" }], icon: "shield", name: "Safety" };

const SETTINGS: MenuGroup = { path: "/settings", aliases: [{ name: "Soft token", path: "/settings/codes" }, { name: "Three-factor sign-in", path: "/settings/codes" }, { name: "One-time code delivery", path: "/settings/codes" }], items: [{ name: "Profile", path: "/settings/profile" }, { name: "Password", path: "/settings/password" }, { name: "Security questions", path: "/settings/questions" }, { name: "Codes and sign-in", path: "/settings/codes" }, { name: "Limits", path: "/settings/limits" }, { name: "Alerts", path: "/settings/alerts" }, { name: "Devices", path: "/settings/devices" }, { name: "Simple view", path: "/settings/simple" }], icon: "cog", name: "Settings" };

export const MENU: readonly MenuGroup[] = [HOME, ACCOUNTS, TRANSFERS, QR, SAVINGS, PLANNING, BILLS, CARDS, TRAVEL, LOANS, SERVICES, SAFETY, SETTINGS];

export const PATHS: Readonly<Record<"freeze" | "home" | "messages" | "password" | "profile", string>> = { freeze: "/safety/freeze", home: "/home", messages: "/services/messages", password: "/settings/password", profile: "/settings/profile" };

export const DOCK: readonly SimpleLink[] = [{ icon: "home", name: "Home", path: "/home" }, { icon: "send", name: "Send", path: "/transfers/send" }, { icon: "qr", name: "Scan", path: "/qr/scan" }, { icon: "bill", name: "Pay", path: "/bills/pay" }];

export const SIMPLE_MENU: readonly SimpleLink[] = [{ icon: "home", name: "Home", path: "/home" }, { icon: "send", name: "Send money", path: "/transfers/send" }, { icon: "bill", name: "Pay a bill", path: "/bills/pay" }, { icon: "wallet", name: "Account history", path: "/accounts/history" }, { icon: "card", name: "Your card", path: "/cards/card" }, { icon: "phone", name: "Is this call real?", path: "/safety/call" }, { icon: "info", name: "Help", path: "/services/help" }, { icon: "cog", name: "Turn off simple view", path: "/settings/simple" }];

export const tabOf = (path: string): string => path === "/transfers/new-standing" ? "/transfers/standing" : path;

export const groupOf = (path: string): MenuGroup | undefined => MENU.find((group) => `/${path.split("/")[1] ?? ""}` === group.path);
