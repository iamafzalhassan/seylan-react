# Seylan concept redesign

[![Check](https://github.com/iamafzalhassan/seylan-react/actions/workflows/check.yml/badge.svg)](https://github.com/iamafzalhassan/seylan-react/actions/workflows/check.yml)
[![Live demo](https://img.shields.io/badge/demo-seylan--ed454.web.app-E31E26)](https://seylan-ed454.web.app/)
![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![TanStack](https://img.shields.io/badge/TanStack-Router_%2B_Query-FF4154)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Platform](https://img.shields.io/badge/platform-Web-3DDC84)

A personal redesign of Seylan Bank's internet banking for Sri Lanka, built with React and TypeScript. It sends money, pays bills and government fees, manages cards, loans and savings, and plans ahead to payday, across more than 75 screens in English, Sinhala and Tamil.

This is a concept, not affiliated with Seylan Bank PLC, and no money is real. There is no server and no account: a small bank runs inside the browser tab, enforces balances and limits, and forgets everything on sign-out. All people, numbers and amounts are made up, and the sign-in details are filled in and locked so nobody can type real ones.

![Seylan concept redesign](public/assets/preview.jpg)

## Features

- **Send money** to a beneficiary, someone new or your own accounts, now or on a later date, by CEFTS or SLIPS, with standing orders and a full transfer history.
- **Bills and government payments**: single bills, several at once, mobile reload, saved billers, ETF contributions with drafts, and giving.
- **QR and cash**: scan to pay, a personal QR code, bill splits, and a code to withdraw cash without a card.
- **Cards**: instalments, reward points, spending by category, subscriptions, card controls, cash advance, and virtual cards that can be used once.
- **Savings**: goals, shared pots, pocket money with tasks, and round-ups that move the spare change from bills and QR payments into a goal.
- **Planning**: a forecast of every payment due before payday, a sorter that splits the salary, a year in review, and set answers to common questions.
- **Safety**: a name check, a scam check, a trusted person, a money lock that needs a branch visit, and one switch that freezes everything.
- **Travel and loans**: currency wallets and exchange, travel mode, gold loans, borrowing against a deposit, and a loan calculator.
- **Receipts** as a PDF or an image, both made in the browser and marked as a demo.
- **Service search** with Ctrl+K, which finds a service by its English, Sinhala or Tamil name.
- **English, Sinhala and Tamil**, switchable at any time, with **light and dark themes**, a simple view with a shorter menu, and hidden balances.

## Architecture

- **Rules live outside React.** `src/domain` is pure functions: a `Bank` goes in and a new `Bank` comes out, with no React, no clock and no storage. Every payment rule is tested without a browser.
- **An in-process bank.** `src/api` is the only folder that stores bank data. It waits like a network would, runs one change at a time from load to save, and checks stored data against a Zod schema before trusting it.
- **TanStack Query for state.** Screens read one `useBank` query and change it through mutations, so the balance, history and forecast can never disagree.
- **Forms are described, not repeated.** Most screens give a typed list of fields to `src/features/form`, or to `Flow`, and get the layout, errors, review step, one-time code, result and receipt back.
- **Lazy routes.** Every page is its own download, and the first load has a limit of 150 KB of JavaScript that fails the check when passed. The page shell downloads alongside the main script, and the logo shows until the page is ready.
- **React Compiler for memoisation.** There is no `useMemo`, `useCallback` or `memo` in the source.

## How the money works

- **Every amount is rounded to cents.** All changes go through `debit` and `credit` in one ledger file, so many small payments never drift.
- **One change, all or nothing.** A payment that breaks a rule throws before anything is saved, so the bank is never left half changed.
- **Checked twice.** The form explains the problem in the reader's language, and the domain refuses the payment again when it is submitted.
- **Round-ups stay out of the way.** They are skipped when the account cannot cover them, or when a later bill in the same batch needs the money.
- **Locked money leaves the balance**, so nothing else can spend it.
- **Starting limits**, which can be changed in Settings:

| Limit | Amount |
|---|---|
| Transfers to other people, each day | LKR 500,000 |
| Bills and government payments, each day | LKR 200,000 |
| One CEFTS transfer (fixed) | LKR 5,000,000 |

## How a transfer stays safe

1. **The name is checked** for someone new. The typed name is compared with the name on the account, and the review step warns about a close or wrong match.
2. **A risky payment gets a pause.** A first payment of LKR 25,000 or more, or a name that does not match, opens a scam check that waits 5 seconds. Ticking any warning sign stops the payment.
3. **A one-time code is asked for** on every transfer to someone else.
4. **A trusted person can approve large amounts**, when one is set, and the payment stops if they say no.
5. **Freeze everything wins.** While it is on, every way to pay out is refused.

## Security

- **Strict headers.** The live site allows no inline script, no outside script, style, font or request, and cannot be shown inside another site.
- **No tracking and no outside requests.** Fonts are served with the site, so no visitor's address goes to a font service.
- **Nothing real can be entered at sign in.** The sign in, register and recover fields are read-only.
- **Data stays in the tab.** The bank lives in session storage and is removed on sign-out.

## Tech stack

| Area | Choice |
|---|---|
| Language | TypeScript 6 in strict mode |
| UI | React 19 with React Compiler, CSS Modules, Geist, Noto Sans Sinhala and Noto Sans Tamil |
| State | TanStack Query |
| Navigation | TanStack Router |
| Validation | Zod |
| Build | Vite 8 |
| QR codes and PDF | Written by hand, no library |
| Testing | Vitest, Testing Library, Playwright, axe |
| Component workshop | Storybook |
| Hosting | Firebase Hosting |

## Design system

Clean and modern, after the Maven Finance concept: quiet panels on a soft canvas, gradient mesh cards in the bank's red (`#E31E26`) and maroon (`#7D0A10`), and frosted glass on the parts that float, such as the top bar, menus and dialogs. Dark mode is complete, not an afterthought. Colours, spacing and both themes are tokens in `src/styles/tokens.css`. Progress is always one small spinner inside the button that was pressed, and nothing shifts when an error appears. Dropdowns and date pickers are custom and work by keyboard, and motion stands still when the system asks for it. Shared components (`Button`, `Dialog`, `DataTable`, `DatePicker`, `SelectField`, `Mesh`, `Slip`, and more) live in `src/ui`, each with its own story.

## Code conventions

- A strict ordering convention for every file: fields sorted by type tier, then type, then name; functions ordered by call order.
- No comments in source. Names, types and ordering carry the meaning.
- One statement per line with no page width limit, and no Prettier. Two ESLint rules written for the project, `one-line` and `no-comments`, enforce this and have their own tests.
- Every user-facing string lives in the Sinhala and Tamil files, 1,833 strings each. The English text is the key, so a missing translation fails the build.

## Project structure

```
src/
    main.tsx                Start-up
    api/                    In-process bank, demo data, query hooks
    app/                    Router, menu, page shell, service search, preferences
    domain/                 Banking rules: ledger, limits, transfer, safety, bills, cards, savings, planning
    features/
        actions/            Buttons and dialogs that change the bank
        form/, flow/        Typed fields, forms, and the review, code and result steps
        receipt/            Receipt drawing, PDF and image
        send-money/         Transfer form, name check, scam check, trusted person
        auth/, home/        Sign in, register, recover, home page
        ...                 accounts, bills, cards, loans, planning, qr, safety, savings, services, settings, transfers, travel
    i18n/                   Translation, dates, si.json and ta.json
    lib/                    Files, storage, CSV, element width
    styles/                 Tokens, base styles, fonts
    test/                   Test bank and helpers
    ui/                     Shared design-system components and stories
e2e/                        Browser tests
lint/                       The project's own ESLint rules
public/                     Symbol, link preview picture, early theme script
scripts/                    First-load size limit
```

## Building

**Requirements:** Node 22.12 or later, and Google Chrome for the browser tests.

- **Run:** `npm install`, then `npm run dev`. It needs no backend and no keys.
- **Components:** `npm run storybook`.
- **Release:** `npm run build` writes the site to `dist/`, and `npm run preview` serves it.
- **Deploy:** `firebase deploy --only hosting` publishes `dist/`. Every path opens the app, so a link to any page works.

## Testing

345 unit and component tests sit beside the code they cover, and use the real in-process bank instead of mocks where they can:

- **`src/domain/`**: cents that stay exact over many payments, daily and CEFTS limits, scam and name checks, round-ups, money locks, month ends, and the payday forecast.
- **`src/api/`**: a refused payment that stores nothing, broken stored data, blocked storage, and sign-out.
- **`src/features/`**: whole tasks in the page, from filling in a form to the receipt, in more than one language.
- **`lint/`**: the project's own ESLint rules.
- **`e2e/`**: every page in Chrome on desktop and phone, checked for errors and overflow in all three languages, for accessibility with axe in English and Sinhala, and for memory leaks when moving between pages.

Run the unit tests with `npm run test`, or everything, including lint and the size limit, with `npm run check`. GitHub Actions runs the same checks on every push to `main` and every pull request.

## Roadmap

- A review of the Sinhala and Tamil text by native readers
- Accessibility scans in Tamil, alongside English and Sinhala
