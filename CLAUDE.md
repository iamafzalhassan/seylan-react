# Seylan concept redesign

A personal redesign of the Seylan Bank (Sri Lanka) internet banking site in plain HTML, CSS and JS. The look follows the Maven Finance Behance design, with the Seylan logo and colours. It is a demo: no server, no real accounts, no real money.

## Hard constraints

- **Never break a statement across lines.** Every statement, object property, list, template string, CSS rule and HTML tag stays on one line, however long it gets. There is no page width limit. A new line only starts a new complete item: the next statement, property, rule or tag.
- **Do not run Prettier or any formatter.** It would split the long lines. Indent with 2 spaces.
- **No comments anywhere.** Names carry the meaning.
- **No frameworks, libraries or build step.** Pages must also work when opened straight from disk (`file://`), so use classic scripts, not ES modules or `fetch`.
- **No docs in the project.** Specs, plans and notes go in a folder on the Desktop. This file is the only `.md` file here.
- **Consistency matters.** Reuse the shared helpers and styles before writing new ones. Add a token to `css/base.css` when a new colour or size is genuinely needed.

## Demo and privacy

- All people, accounts, numbers and amounts are made up. Never copy real details from screenshots of the live site. The profile name is Afzal.
- Keep the "Concept redesign, not affiliated with Seylan Bank PLC" label and the demo notices.
- Receipts have no watermark. They keep the "Demo receipt, not proof of payment" label and the footer note, and never carry the bank's logo.
- Sign in, register and recover are filled with made-up details in `readonly` fields, so nobody can type real ones on the public site. Keep them locked.
- Never ask for real bank details or passwords. Rates, fees and rewards are labelled as samples.

## Files

- `css/base.css`: tokens, light and dark themes, shared controls, glass effects. `css/app.css`: signed-in pages. `css/auth.css`: sign-in, register and recover pages.
- `js/` has three folders: `shared` for code used by more than one page, `lang` for translation, and `pages`. Nothing sits loose in `js/`.
- `firebase.json` sets up Firebase Hosting. Leave `cleanUrls` off, because the menu relies on `.html` file names.
- The live site is `seylan-ed454.web.app`. Deploy with `firebase deploy --only hosting`, and only when asked. Its security headers block inline scripts and any outside script or request, so a page can work from disk and still break live.
- Every page carries `og:` tags, which WhatsApp and other apps read to show a link preview. They need full `https://` addresses, so change them if the site moves. The picture is `assets/preview.jpg`, 1200 by 630, without the bank's logo.
- `404.html` is the page Firebase shows for a wrong address, at any depth. `js/shared/base.js` finds the top of the site for it, first beside the page and then from `/`, so it also works from disk.
- `index.html` (sign in) stays at the top level because it opens the site. Every other page is in `pages/`. Pages there link to each other by file name, to sign in with `../index.html`, and to files with `../css/`, `../js/` and `../assets/`. In scripts, start file paths with `ROOT` from `early.js`, which works from both levels.
- `js/shared/early.js`: runs in the head before the styles. Sets the theme and loads the dictionary early for Sinhala and Tamil.
- `js/shared/core.js`: icons, formatting helpers, demo data (`seed`), `store`, `toast`, form errors.
- `js/shared/loader.js`: the iOS spinner, `busy` and `pause`.
- `js/lang/lang.js` and `js/lang/words.js`: translation and its dictionary.
- `js/shared/shell.js`: menu, top bar, service search. `js/shared/dates.js`: date picker.
- `js/shared/kit.js`: shared building blocks: `flow`, `runViews`, `sections`, `table`, `debit`, `credit`, `askCode`, `askSure`, `askDialog`, `askForm` (a short form in a dialog), `shortBy`, `roundUp`.
- `js/shared/guard.js`: name check, scam check and trusted person, used by Transfers and Safety.
- `js/shared/steps.js`: `stepForm`, which splits the register and recover forms into short steps.
- `js/shared/receipt.js`: receipts as PDF or image. `js/shared/qrcode.js`: QR codes.
- `js/pages/`: one script for each page, with the same name as the page, except `login.js` (`index.html`) and `plans.js` (scheduled transfers and standing orders in `transfer.html`).
- Script order in a page: `core`, `loader`, `lang`, `dates`, `shell`, `kit`, `receipt`, `guard`, then the page's own script. Leave out the ones a page does not need.

## Behaviour

- **Progress is always the iOS spinner** through `busy(event or button, job)`, the same idea as `AppLoader` in the Flutter projects. It replaces the button label and locks the form or dialog. Call it after validation passes and before anything changes, and stop if it returns false: `if (!(await busy(event))) return;`. `askCode` and `askSure` already include it. Only buttons show it, including links styled as `.btn`. Menus, tabs, the bottom bar, cards and text links never do: a menu item lights up as soon as it is tapped.
- **Money** changes go through `debit` and `credit`. Any other sum on a stored amount is wrapped in `cents`. Show amounts with `money`, or `plain` inside a sentence.
- **Money inputs** use `inputmode="decimal"`, which adds commas while typing. Read them with `toNumber`.
- **Tables** use `table`. End a heading with `#` for a right-aligned number, and add `~` to show the heading beside the value on phones, where the heading row is hidden. A second number in a row needs `~`, or nobody can tell what it is.
- **Paying accounts** come from `payers()`, which leaves out the children's account and the fixed deposit. The children's account can only receive.
- **Freeze everything** (`db.safety.frozen`) stops all money going out. Every new way to pay must refuse with `FROZEN`. Forms with `spends` and checks with `shortBy` already do.
- **Locked money** leaves the account balance and sits in `db.locks`, so nothing can spend it.
- **Transfers to other people** go through `risky`, `askScam` and `askTrusted` in `confirmTransfer`.
- **Round-ups** happen inside `debit`, for bills and QR payments only.
- **Simple view** (`seylan-simple` in `localStorage`, class `simple` on the page) swaps the menu for `SIMPLE_MENU` and hides the tabs, so any page listed there must work without them.
- **Page tabs** scroll to the selected one with `showTab`, which runs again after translation and font loading because both change the widths.
- **Ask your bank** matches set questions in `ANSWERS`. It is not AI, and the page says so.
- **Bills** check `overBillLimit`. That covers every bill, reload, government and ETF payment, but not giving.
- **Call `store.save()`** after every change to `db`. If the shape of the demo data changes, raise the number in `store.key`.
- **Escape** anything a person typed with `esc` before putting it in HTML.
- **Hide balances** blurs `.money` elements only, so do not put balances in plain text such as dropdown options without checking `hide-money`.

## Languages

- The site is in English, Sinhala and Tamil. Write the English text in the code, then add one line to `js/lang/words.js`: `English|Sinhala|Tamil`. Use `{}` where a value goes, or `{1}` and `{2}` to change the order.
- Every new piece of text needs both translations, including errors, hints, placeholders and `aria-label` text.
- Dates in the `en-GB` format translate by themselves. Mark text that must stay as it is with `data-lang-skip`.
- Sinhala and Tamil run longer than English. Nothing may overflow at 390px wide in any language.

## Design

- Font is Geist, with Noto Sans Sinhala and Noto Sans Tamil. Main colours are red `#e31e26` and maroon `#7d0a10`. Gradient cards use `mesh` with `RIBBON`.
- White text on red uses `--red-solid`, not `--red`, which is too light for it in dark mode.
- Clean, minimal and modern, with frosted glass on floating parts: top bar, menus, dialogs, pickers and messages.
- Dropdowns, date pickers and scrollbars are custom. Do not bring back the browser's own look where the custom one is supported.
- Nothing may shake. Page buttons go in `.actions` inside `.page-head`, which keeps its height with or without them. Error messages use the empty space under a field, so keep at least 28px between rows that have them and put the error slot last in its `.field`.
- Sign in, register and recover (`auth-fit`) fit the screen without scrolling in all three languages, with errors showing. Longer text there opens in an info dialog.
- Every screen works in light and dark, on phone and desktop, by keyboard, and with reduced motion.
- Text is plain and short, in sentence case. Errors say what to do next.
- Button text stays on one line at 390px in every language, and is never cut with an ellipsis. Shorten the label first. On phones, buttons that do not fit side by side move to their own row. Only the Home shortcuts may use two lines.
- Only browser tab titles use title case: `Bill Forecast | Seylan Concept Redesign`. Set them with `setTitle`, which adds the capitals.
