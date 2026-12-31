# Seylan concept redesign

A personal redesign of a Sri Lankan internet banking site, built with React 19 and TypeScript. It has more than 75 screens in three languages, with light and dark themes.

**[Open the demo](https://seylan-ed454.web.app/)**

> Concept redesign, not affiliated with Seylan Bank PLC. There is no server, no real account and no real money. All people, numbers and amounts are made up.

![Preview](public/assets/preview.jpg)

## What it does

- Send money, pay bills, plan ahead, save, manage cards and travel money, all against a small bank that runs in the browser.
- Checks a payment the way a careful bank would: name check, scam questions, a trusted person, locked money and a switch that freezes everything.
- Works in English, Sinhala and Tamil, by keyboard, on a phone, and with reduced motion.

## How it is built

| Folder | What is in it |
| --- | --- |
| `src/domain` | The banking rules, as pure functions. A `Bank` goes in and a new `Bank` comes out. No React, clock or storage. |
| `src/api` | The bank itself and its TanStack Query hooks. The only folder that saves bank data. |
| `src/ui` | Shared building blocks, each with its own CSS Module and Storybook story. |
| `src/features` | One folder for each part of the bank. |
| `src/app` | Router, menus and page shell. |
| `src/i18n` | Translations. The English text is the key, so a missing translation fails the build. |

A few choices worth a look:

- **Rules live outside React.** Every payment rule can be tested without a browser. Start with [`transfer.ts`](src/domain/transfer.ts) and [`safety.ts`](src/domain/safety.ts).
- **Forms are described, not repeated.** Most screens give a typed list of fields to [`src/features/form`](src/features/form) and get layout, errors, checks and a receipt back.
- **No hand-written memoisation.** React Compiler does it.
- **The code style is enforced.** Two small ESLint rules in [`lint`](lint) keep each statement on one line and keep comments out, and they have their own tests.
- **Every page is its own download.** The first load has a size limit of 150 KB of JavaScript.

## Run it

You need Node 22.12 or newer. The browser tests use your installed Google Chrome.

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run check` | Lint, unit tests, build, size limit and browser tests |
| `npm run test` | Unit and component tests |
| `npm run test:e2e` | Every page in Chrome, with accessibility, overflow and memory checks |
| `npm run storybook` | The building blocks on their own |

## Built with

React 19 with React Compiler, TypeScript, Vite, TanStack Router and Query, Zod, CSS Modules, Vitest, Testing Library, Playwright, axe and Storybook.
