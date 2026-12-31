import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, createRoute, createRouter, lazyRouteComponent, notFound, Outlet, redirect, type RouteComponent, type RouterHistory } from "@tanstack/react-router";
import * as z from "zod/mini";

import type { BankApi } from "@/api/bankApi";
import { bankQuery } from "@/api/queries";
import { loadEveryLanguage } from "@/i18n/useEveryLanguage";

import { FailurePage } from "./FailurePage";
import { MENU } from "./menu";

const optionalText = z.catch(z.optional(z.string()), undefined);

interface RouterContext {
  readonly api: BankApi;
  readonly queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({ component: Outlet, errorComponent: FailurePage, notFoundComponent: lazyRouteComponent(() => import("@/features/auth/MissingPage"), "MissingPage") });

const shellRoute = createRoute({ component: lazyRouteComponent(() => import("./AppShell"), "AppShell"), getParentRoute: () => rootRoute, id: "bank", loader: ({ context }) => context.queryClient.query({ ...bankQuery(context.api), staleTime: "static" }) });

const pageRoute = <Path extends string>(path: Path, component: RouteComponent) => createRoute({ component, getParentRoute: () => shellRoute, path });

const authRoutes = [createRoute({ component: lazyRouteComponent(() => import("@/features/auth/SignInPage"), "SignInPage"), getParentRoute: () => rootRoute, path: "/" }), createRoute({ component: lazyRouteComponent(() => import("@/features/auth/RegisterPage"), "RegisterPage"), getParentRoute: () => rootRoute, path: "/register" }), createRoute({ component: lazyRouteComponent(() => import("@/features/auth/RecoverPage"), "RecoverPage"), getParentRoute: () => rootRoute, path: "/recover" })] as const;

const homeRoute = pageRoute("/home", lazyRouteComponent(() => import("@/features/home/HomePage"), "HomePage"));

const sendMoneyRoute = createRoute({ component: lazyRouteComponent(() => import("@/features/send-money/SendMoneyPage"), "SendMoneyPage"), getParentRoute: () => shellRoute, path: "/transfers/send", validateSearch: z.object({ to: optionalText }) });

const accountHistoryRoute = createRoute({ component: lazyRouteComponent(() => import("@/features/accounts/HistoryPage"), "HistoryPage"), getParentRoute: () => shellRoute, path: "/accounts/history", validateSearch: z.object({ account: optionalText }) });

const accountRoutes = [pageRoute("/accounts/balances", lazyRouteComponent(() => import("@/features/accounts/BalancesPage"), "BalancesPage")), pageRoute("/accounts/linked", lazyRouteComponent(() => import("@/features/accounts/LinkedPage"), "LinkedPage")), pageRoute("/accounts/abroad", lazyRouteComponent(() => import("@/features/accounts/AbroadPage"), "AbroadPage")), pageRoute("/accounts/letters", lazyRouteComponent(() => import("@/features/accounts/LettersPage"), "LettersPage")), pageRoute("/accounts/open", lazyRouteComponent(() => import("@/features/accounts/OpenPage"), "OpenPage")), pageRoute("/accounts/requests", lazyRouteComponent(() => import("@/features/accounts/RequestsPage"), "RequestsPage"))] as const;

const transferRoutes = [pageRoute("/transfers/beneficiaries", lazyRouteComponent(() => import("@/features/transfers/BeneficiariesPage"), "BeneficiariesPage")), pageRoute("/transfers/history", lazyRouteComponent(() => import("@/features/transfers/TransferHistoryPage"), "TransferHistoryPage")), pageRoute("/transfers/scheduled", lazyRouteComponent(() => import("@/features/transfers/ScheduledPage"), "ScheduledPage")), pageRoute("/transfers/standing", lazyRouteComponent(() => import("@/features/transfers/StandingPage"), "StandingPage")), pageRoute("/transfers/new-standing", lazyRouteComponent(() => import("@/features/transfers/NewStandingPage"), "NewStandingPage"))] as const;

const qrRoutes = [pageRoute("/qr/scan", lazyRouteComponent(() => import("@/features/qr/ScanPage"), "ScanPage")), pageRoute("/qr/mine", lazyRouteComponent(() => import("@/features/qr/MyCodePage"), "MyCodePage")), pageRoute("/qr/split", lazyRouteComponent(() => import("@/features/qr/SplitPage"), "SplitPage")), pageRoute("/qr/cash", lazyRouteComponent(() => import("@/features/qr/CashPage"), "CashPage"))] as const;

const payBillRoute = createRoute({ component: lazyRouteComponent(() => import("@/features/bills/PayBillPage"), "PayBillPage"), getParentRoute: () => shellRoute, path: "/bills/pay", validateSearch: z.object({ biller: optionalText }) });
const governmentRoute = createRoute({ component: lazyRouteComponent(() => import("@/features/bills/GovernmentPage"), "GovernmentPage"), getParentRoute: () => shellRoute, loader: loadEveryLanguage, path: "/bills/government", validateSearch: z.object({ service: optionalText }) });

const billRoutes = [pageRoute("/bills/bulk", lazyRouteComponent(() => import("@/features/bills/PayBillsPage"), "PayBillsPage")), pageRoute("/bills/reload", lazyRouteComponent(() => import("@/features/bills/ReloadPage"), "ReloadPage")), pageRoute("/bills/billers", lazyRouteComponent(() => import("@/features/bills/BillersPage"), "BillersPage")), pageRoute("/bills/etf", lazyRouteComponent(() => import("@/features/bills/EtfPage"), "EtfPage")), pageRoute("/bills/giving", lazyRouteComponent(() => import("@/features/bills/GivingPage"), "GivingPage")), pageRoute("/bills/history", lazyRouteComponent(() => import("@/features/bills/BillHistoryPage"), "BillHistoryPage"))] as const;

const savingsRoutes = [pageRoute("/savings/goals", lazyRouteComponent(() => import("@/features/savings/GoalsPage"), "GoalsPage")), pageRoute("/savings/pocket", lazyRouteComponent(() => import("@/features/savings/PocketPage"), "PocketPage")), pageRoute("/savings/roundups", lazyRouteComponent(() => import("@/features/savings/RoundUpsPage"), "RoundUpsPage")), pageRoute("/savings/shared", lazyRouteComponent(() => import("@/features/savings/SharedPage"), "SharedPage"))] as const;

const planningRoutes = [pageRoute("/planning/forecast", lazyRouteComponent(() => import("@/features/planning/ForecastPage"), "ForecastPage")), pageRoute("/planning/payday", lazyRouteComponent(() => import("@/features/planning/PaydayPage"), "PaydayPage")), pageRoute("/planning/year", lazyRouteComponent(() => import("@/features/planning/YearPage"), "YearPage")), pageRoute("/planning/ask", lazyRouteComponent(() => import("@/features/planning/AskPage"), "AskPage"))] as const;

const cardRoutes = [pageRoute("/cards/card", lazyRouteComponent(() => import("@/features/cards/CardPage"), "CardPage")), pageRoute("/cards/transactions", lazyRouteComponent(() => import("@/features/cards/CardTransactionsPage"), "CardTransactionsPage")), pageRoute("/cards/pay", lazyRouteComponent(() => import("@/features/cards/PayCardPage"), "PayCardPage")), pageRoute("/cards/instalments", lazyRouteComponent(() => import("@/features/cards/InstalmentsPage"), "InstalmentsPage")), pageRoute("/cards/rewards", lazyRouteComponent(() => import("@/features/cards/RewardsPage"), "RewardsPage")), pageRoute("/cards/spending", lazyRouteComponent(() => import("@/features/cards/SpendingPage"), "SpendingPage")), pageRoute("/cards/virtual", lazyRouteComponent(() => import("@/features/cards/VirtualCardsPage"), "VirtualCardsPage")), pageRoute("/cards/subscriptions", lazyRouteComponent(() => import("@/features/cards/SubscriptionsPage"), "SubscriptionsPage")), pageRoute("/cards/controls", lazyRouteComponent(() => import("@/features/cards/ControlsPage"), "ControlsPage")), pageRoute("/cards/advance", lazyRouteComponent(() => import("@/features/cards/AdvancePage"), "AdvancePage")), pageRoute("/cards/statement", lazyRouteComponent(() => import("@/features/cards/StatementPage"), "StatementPage")), pageRoute("/cards/lost", lazyRouteComponent(() => import("@/features/cards/LostPage"), "LostPage"))] as const;

const travelRoutes = [pageRoute("/travel/wallets", lazyRouteComponent(() => import("@/features/travel/WalletsPage"), "WalletsPage")), pageRoute("/travel/exchange", lazyRouteComponent(() => import("@/features/travel/ExchangePage"), "ExchangePage")), pageRoute("/travel/trip", lazyRouteComponent(() => import("@/features/travel/TripPage"), "TripPage"))] as const;

const loanRoutes = [pageRoute("/loans/loans", lazyRouteComponent(() => import("@/features/loans/LoansPage"), "LoansPage")), pageRoute("/loans/gold", lazyRouteComponent(() => import("@/features/loans/GoldPage"), "GoldPage")), pageRoute("/loans/deposit", lazyRouteComponent(() => import("@/features/loans/DepositPage"), "DepositPage")), pageRoute("/loans/calculator", lazyRouteComponent(() => import("@/features/loans/CalculatorPage"), "CalculatorPage")), pageRoute("/loans/history", lazyRouteComponent(() => import("@/features/loans/LoanHistoryPage"), "LoanHistoryPage"))] as const;

const branchesRoute = createRoute({ component: lazyRouteComponent(() => import("@/features/services/BranchesPage"), "BranchesPage"), getParentRoute: () => shellRoute, loader: loadEveryLanguage, path: "/services/branches" });

const visitRoute = createRoute({ component: lazyRouteComponent(() => import("@/features/services/VisitPage"), "VisitPage"), getParentRoute: () => shellRoute, path: "/services/visit", validateSearch: z.object({ branch: optionalText }) });

const serviceRoutes = [pageRoute("/services/cheques", lazyRouteComponent(() => import("@/features/services/ChequesPage"), "ChequesPage")), pageRoute("/services/budget", lazyRouteComponent(() => import("@/features/services/BudgetPage"), "BudgetPage")), pageRoute("/services/rates", lazyRouteComponent(() => import("@/features/services/RatesPage"), "RatesPage")), pageRoute("/services/calendar", lazyRouteComponent(() => import("@/features/services/CalendarPage"), "CalendarPage")), pageRoute("/services/dispute", lazyRouteComponent(() => import("@/features/services/DisputePage"), "DisputePage")), pageRoute("/services/messages", lazyRouteComponent(() => import("@/features/services/MessagesPage"), "MessagesPage")), pageRoute("/services/help", lazyRouteComponent(() => import("@/features/services/HelpPage"), "HelpPage"))] as const;

const safetyRoutes = [pageRoute("/safety/lock", lazyRouteComponent(() => import("@/features/safety/LockPage"), "LockPage")), pageRoute("/safety/freeze", lazyRouteComponent(() => import("@/features/safety/FreezePage"), "FreezePage")), pageRoute("/safety/checks", lazyRouteComponent(() => import("@/features/safety/ChecksPage"), "ChecksPage")), pageRoute("/safety/trusted", lazyRouteComponent(() => import("@/features/safety/TrustedPage"), "TrustedPage")), pageRoute("/safety/call", lazyRouteComponent(() => import("@/features/safety/CallPage"), "CallPage"))] as const;

const settingsRoutes = [pageRoute("/settings/profile", lazyRouteComponent(() => import("@/features/settings/ProfilePage"), "ProfilePage")), pageRoute("/settings/password", lazyRouteComponent(() => import("@/features/settings/PasswordPage"), "PasswordPage")), pageRoute("/settings/questions", lazyRouteComponent(() => import("@/features/settings/QuestionsPage"), "QuestionsPage")), pageRoute("/settings/codes", lazyRouteComponent(() => import("@/features/settings/CodesPage"), "CodesPage")), pageRoute("/settings/limits", lazyRouteComponent(() => import("@/features/settings/LimitsPage"), "LimitsPage")), pageRoute("/settings/alerts", lazyRouteComponent(() => import("@/features/settings/AlertsPage"), "AlertsPage")), pageRoute("/settings/devices", lazyRouteComponent(() => import("@/features/settings/DevicesPage"), "DevicesPage")), pageRoute("/settings/simple", lazyRouteComponent(() => import("@/features/settings/SimplePage"), "SimplePage"))] as const;

const otherRoute = createRoute({ beforeLoad: ({ location }) => openFirstPage(location.pathname), getParentRoute: () => rootRoute, path: "$" });

const routeTree = rootRoute.addChildren([...authRoutes, shellRoute.addChildren([homeRoute, sendMoneyRoute, accountHistoryRoute, ...accountRoutes, ...transferRoutes, ...qrRoutes, payBillRoute, governmentRoute, ...billRoutes, ...savingsRoutes, ...planningRoutes, ...cardRoutes, ...travelRoutes, ...loanRoutes, branchesRoute, visitRoute, ...serviceRoutes, ...safetyRoutes, ...settingsRoutes]), otherRoute]);

function openFirstPage(path: string): void {
  const first = MENU.find((group) => group.path === path)?.items[0];
  if (first) redirect({ replace: true, throw: true, to: first.path });
  notFound({ throw: true });
}

export const createAppRouter = (context: RouterContext, history?: RouterHistory) => createRouter({ context, defaultErrorComponent: FailurePage, defaultPreload: "intent", routeTree, scrollRestoration: true, ...history && { history } });

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
