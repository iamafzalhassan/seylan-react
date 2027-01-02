# Seylan concept redesign

A personal redesign of the Seylan Bank (Sri Lanka) internet banking site in React and TypeScript. The look follows the Maven Finance Behance design, with the Seylan logo and colours. It is a demo: no server, no real accounts, no real money.

## Hard constraints

- **Never break a statement across lines.** Every statement, object property, list, template string, CSS rule and HTML tag stays on one line, however long it gets. There is no page width limit. A new line only starts a new complete item: the next statement, property, rule or tag.
- **Do not run Prettier or any formatter.** It would split the long lines. Indent with 2 spaces.
- **No comments, ever, in any file.** Names carry the meaning. This includes lint directives and `///` references. The ESLint rule `local/no-comments` blocks them.
- **Never commit.** Leave all work uncommitted.
- **No docs in the project.** Specs, plans and notes go in a folder on the Desktop. The only `.md` files here are this one and `README.md`.
- **Consistency matters.** Reuse the shared helpers and styles before writing new ones. Add a token to `src/styles/tokens.css` when a new colour or size is genuinely needed.

## React code style

These rules cover every `.ts` and `.tsx` file. They change order and spacing only, never logic, names or behaviour. The one-line rule above applies in full.

**One line**

- Every import, call, parameter list, object, type, ternary, method chain and opening tag stays on one line, however long. A tag and its props are never split.
- A new line only starts the next statement or `case`, the next interface or class member, or the next child of an element that opens up.
- An element opens up when it has two or more children, or when its only child opens up. Each child then gets its own line. Every other element stays on one line.
- An element that holds text always stays on one line, because a break changes the spaces React renders.
- Start JSX on the `return` line, with no wrapping brackets. `else` and `catch` stay on the line of the closing brace.
- Enforce this with the custom ESLint rule `local/one-line`. Never add Prettier or format on save. Use double quotes, semicolons and no trailing commas.

**Order**

- **Dependencies win.** Code that reads a value comes after it. If that clashes with a rule here, move the dependent line down just far enough.
- **File:** imports, constants, types (unions, then interfaces, props last), the one exported component, its private components, private hooks, private functions. Named exports only.
- **Component or hook:** context, router and id hooks; refs; state; nullable state; data and custom hooks; derived values; handlers; effects; early returns; `return` JSX last.
- **Fields** (constants, interface members, state, refs, derived values) sort by type tier, then type name, then variable name. Tier 1 is `bigint`, `boolean`, `number`, `string`, `symbol`. Tier 2 is collections, sorted by their long form, so `string[]` sorts as `Array<string>`. Tier 3 is everything else, functions first. `T | null` follows `T`, then `name?: T`. `children` is always last.
- **Functions** sort by call order: entry points by name, and each helper directly after the last function that calls it.
- **Classes:** static fields, readonly fields, mutable fields, nullable fields, constructor, getters and setters, public methods, private methods, lifecycle in run order, `render` last.
- **JSX props and option objects** are alphabetical, with `key` first, then `ref`, and children last. Never move spreads, mixed shorthand styles, CSS declarations, or TanStack options whose types depend on an earlier key.
- **Mirrored lists** (destructured props, schemas, default values, factories, serialised keys) follow the order of the interface they mirror.
- **Imports** come in five blocks: `react`, packages, `@/` paths, relative paths, styles. Types are imported inline with `type`.

**Blank lines**

- One blank line between different types in a group, between groups, and around every function, effect and multi-line handler. None between fields of the same type, and none inside JSX, objects or argument lists.

**React**

- Never reorder existing effects. They run in the order they are written.
- Anything that can be worked out from props or state is a derived value, not state.
- React Compiler handles memoisation. Do not write `useMemo`, `useCallback` or `memo` by hand.
- No `try` inside a component or hook, because React Compiler can skip the whole component without a warning. Put it in a plain function that returns the result.
- Single-expression functions and components use `=>`. Handlers are arrow functions. Exported functions, components and hooks with several statements use `function`.

## Structure

- `npm run check` runs lint, unit tests, build, size limit and browser tests. Run it before calling work done.
- `src/domain`: banking rules as pure functions, `Bank` in and `Bank` out. No React, no clock, no storage.
- `src/api`: the in-process bank, its demo data (`seed.ts`) and its TanStack Query hooks. Only this folder saves bank data in `sessionStorage`.
- `src/ui`: shared building blocks, each with its own CSS Module and story. `src/features`: one folder for each feature. `src/app`: shell, router, menu and providers.
- `src/features/form`: `Field` lists, `useFields`, `InlineForm` and `FormDialog`. `src/features/flow`: `Flow`, a form with a review step, a result and a receipt. Use these before writing a form by hand.
- `scripts/preloadShell.ts` adds the page shell to `index.html` at build time, so it downloads with the main script. The `shared` group in `vite.config.ts` joins files used by 30 or more pages. It can change the order of styles, so no style may rely on its file loading after a shared one.
- `.github/workflows/check.yml` runs every check on GitHub. Update it when `npm run check` changes.
- `src/styles`: `tokens.css` (colours, spacing, both themes), `base.css` and `fonts.css`. The fonts are npm packages. Never load them from another site, because a slow one leaves the page blank.
- `public/early.js` runs before the styles and sets the theme. It is a separate file because the live site blocks inline scripts.
- `lint`: the project's own ESLint rules and their tests. `e2e`: browser tests in Chrome. `scripts/size.js`: the limits of 150 KB and 15 files for the first load.

## Demo and privacy

- All people, accounts, numbers and amounts are made up. Never copy real details from screenshots of the live site. The profile name is Afzal.
- Keep the "Concept redesign, not affiliated with Seylan Bank PLC" label and the demo notices.
- Receipts have no watermark. They keep the "Demo receipt, not proof of payment" label and the footer note, and never carry the bank's logo.
- Sign in, register and recover are filled with made-up details in `readonly` fields, so nobody can type real ones on the public site. Keep them locked.
- Contact details are made up too: `011 000 0123`, `help@example.com` and "Demo House, 1 Sample Street, Colombo". Never show the bank’s real phone numbers, email or address.
- Never ask for real bank details or passwords. Rates, fees and rewards are labelled as samples.

## Hosting

- The live site is `seylan-ed454.web.app`. Run `npm run build`, then `firebase deploy --only hosting`, and only when asked. It publishes `dist`.
- The security headers in `firebase.json` block inline scripts and any outside script, style, font or request, so a page can work in development and still break live.
- After a deploy, an open page still asks for the old files, which are gone. `src/lib/newVersion.ts` spots this and reloads once. Every new dynamic import must end up in `FailurePage` or use it.
- Old addresses such as `/pages/bills.html` redirect to sign in. Unknown addresses open the app, which shows its own "Page not found".
- `index.html` carries `og:` tags, which WhatsApp and other apps read to show a link preview. They need full `https://` addresses, so change them if the site moves. The picture is `public/assets/preview.jpg`, 1200 by 630, without the bank's logo.

## Behaviour

- **Progress is always the iOS spinner** (`Loader`), through the `isBusy` prop of `Button` and `Dialog`. It replaces the button label and locks the form or dialog. It starts after validation passes. Only buttons show it. Menus, tabs, the bottom bar, cards and text links never do: a menu item lights up as soon as it is tapped.
- **Money** changes go through `debit` and `credit` in `src/domain/ledger.ts`. Any other sum on a stored amount is wrapped in `roundCents`. Show amounts with `Money`, or `formatMoney` inside a sentence.
- **Money inputs** use `inputmode="decimal"`, which adds commas while typing. Use `AmountField` or `MoneyField`, and read them with `toNumber`.
- **Tables** use `DataTable`. Set `isNumber` for a right-aligned number, and `isLabelled` to show the heading beside the value on phones, where the heading row is hidden. A second number in a row needs `isLabelled`, or nobody can tell what it is.
- **Paying accounts** come from `isPayer`, which leaves out the children's account and the fixed deposit. The children's account can only receive.
- **Freeze everything** (`bank.safety.isFrozen`) stops all money going out. Every new way to pay must refuse with `FROZEN`. Forms with `spends` and `paymentProblem` already do.
- **Locked money** leaves the account balance and sits in `bank.locks`, so nothing can spend it.
- **Transfers to other people** go through `requiredChecks` in `src/domain/safety.ts`, which decides on the scam check, the trusted person and the code.
- **Round-ups** happen inside `debit`, for bills and QR payments only.
- **Simple view** (`seylan-simple` in `localStorage`) swaps the menu for the short one in `src/app/menu.ts` and hides the tabs, so any page listed there must work without them.
- **Page tabs** scroll to the selected one, and again after translation and font loading because both change the widths.
- **Ask your bank** matches set questions. It is not AI, and the page says so.
- **Bills** check the daily limit in `src/domain/limits.ts`. That covers every bill, reload, government and ETF payment, but not giving.
- **Demo data** is checked against `bankSchema` when it loads. If its shape changes, raise the number in `STORE_KEY`.
- **Hide balances** blurs `Money` only, so do not put balances in plain text such as dropdown options without checking the preference.

## Languages

- The site is in English, Sinhala and Tamil. Write `t("English text", value)`, then add the same key to `src/i18n/si.json` and `src/i18n/ta.json`. TypeScript fails the build if one is missing. Use `{}` where a value goes, or `{1}` and `{2}` to change the order.
- Every new piece of text needs both translations, including errors, hints, placeholders and `aria-label` text.
- Show dates with `showDay` and stored names with `tName`. Text that is saved with values inside it, such as "25 cheques, collect at branch", needs its pattern in `STORED_KEYS` in `translate.ts`. Save dates inside such text as `2026-12-31`.
- Sinhala and Tamil run longer than English. Nothing may overflow at 390px wide in any language.

## Design

- The logo is a vector traced from the old picture: `Logo` in `src/ui`, and `public/assets/symbol.svg` for the browser tab and the loading screen. They hold the same symbol, so change both together. If an official vector turns up, use that.
- Font is Geist, with Noto Sans Sinhala and Noto Sans Tamil. Main colours are red `#e31e26` and maroon `#7d0a10`. Gradient cards use `Mesh`.
- White text on red uses `--red-solid`, not `--red`, which is too light for it in dark mode.
- Clean, minimal and modern, with frosted glass on floating parts: top bar, menus, dialogs, pickers and messages.
- Dropdowns, date pickers and scrollbars are custom. Do not bring back the browser's own look where the custom one is supported.
- Spacing comes from the tokens in `src/styles/tokens.css`, never from inline margins: `--gap-tight` 8px (label to input, between buttons), `--gap-tile` 12px (between tiles), `--gap` 16px (between panels, heading to content), `--gap-row` 28px (between field rows, and above every full-size button or `FormActions`), `--pad` inside panels, slips and dialogs. Stack fields in `FieldGrid` or `FormRows`.
- Nothing may shake. Page buttons go in the actions of `PageHead`, which keeps its height with or without them. Error messages use the empty space under a field, so keep at least 28px between rows that have them and use `Field`, which puts the error slot last.
- Sign in, register and recover fit the screen without scrolling in all three languages, with errors showing. Longer text there opens in an info dialog.
- Every screen works in light and dark, on phone and desktop, by keyboard, and with reduced motion.
- Text is plain and short, in sentence case. Errors say what to do next.
- Button text stays on one line at 390px in every language, and is never cut with an ellipsis. Shorten the label first. On phones, buttons that do not fit side by side move to their own row. Only the Home shortcuts may use two lines.
- Only browser tab titles use title case: `Bill Forecast | Seylan Concept Redesign`. `PageTitle` adds the capitals.
