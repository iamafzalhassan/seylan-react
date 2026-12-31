const MENU = [{ name: "Home", icon: "home", href: "dashboard.html", page: "home" }, { name: "Accounts", icon: "wallet", page: "accounts", items: ["Balances|accounts.html#balances", "Account history|accounts.html#history", "Other banks|accounts.html#linked", "Money from abroad|accounts.html#abroad", "Letters and certificates|accounts.html#letters", "Open an account|accounts.html#open", "Your requests|accounts.html#requests"], also: ["Last debit and credit|accounts.html#history", "Open a fixed deposit|accounts.html#open", "Download a statement|accounts.html#history", "Link another bank|accounts.html#linked", "Visa letter|accounts.html#letters", "Tax certificate|accounts.html#letters", "Remittance|accounts.html#abroad"] }, { name: "Transfers", icon: "send", page: "transfer", items: ["Send money|transfer.html#send", "Beneficiaries|transfer.html#beneficiaries", "Transfer history|transfer.html#history", "Scheduled transfers|transfer.html#scheduled", "Standing orders|transfer.html#standing"], also: ["Create a standing order|transfer.html#new-standing", "Transfer between my accounts|transfer.html#send", "CEFTS and SLIPS transfers|transfer.html#send"] }, { name: "QR and cash", icon: "qr", page: "qr", items: ["Scan to pay|qr.html#scan", "Your QR code|qr.html#mine", "Split a bill|qr.html#split", "Cash without a card|qr.html#cash"], also: ["LankaQR|qr.html#scan", "Cardless ATM withdrawal|qr.html#cash", "Ask for money|qr.html#mine"] }, { name: "Savings", icon: "target", page: "savings", items: ["Savings goals|savings.html#goals", "Pocket money|savings.html#pocket", "Round-ups|savings.html#roundups", "Shared pots|savings.html#shared"], also: ["Avurudu savings|savings.html#goals", "Children’s allowance|savings.html#pocket"] }, { name: "Planning", icon: "chart", page: "planning", items: ["Bill forecast|planning.html#forecast", "Payday sorter|planning.html#payday", "Year in review|planning.html#year", "Ask your bank|planning.html#ask"], also: ["Left on payday|planning.html#forecast", "Split my salary|planning.html#payday"] }, { name: "Bills and government", icon: "bill", page: "bills", items: ["Pay a bill|bills.html#pay", "Pay several bills|bills.html#bulk", "Mobile reload|bills.html#reload", "Saved billers|bills.html#billers", "Government payments|bills.html#government", "ETF payments|bills.html#etf", "Giving|bills.html#giving", "Payment history|bills.html#history"], also: ["Electricity bill|bills.html#pay", "Water bill|bills.html#pay", "GovPay|bills.html#government", "Traffic fine|bills.html?service=traffic#government", "Income tax|bills.html?service=income#government", "Passport fee|bills.html?service=passport#government", "Donate to charity|bills.html#giving"] }, { name: "Cards", icon: "card", page: "cards", items: ["Your card|cards.html#card", "Card transactions|cards.html#transactions", "Pay card bill|cards.html#pay", "Pay in instalments|cards.html#instalments", "Reward points|cards.html#rewards", "Spending|cards.html#spending", "Virtual cards|cards.html#virtual", "Subscriptions|cards.html#subscriptions", "Card controls|cards.html#controls", "Cash advance|cards.html#advance", "Request a statement|cards.html#statement", "Lost or stolen card|cards.html#lost"], also: ["Freeze card|cards.html#card", "Unbilled transactions|cards.html#transactions", "Block gambling|cards.html#controls", "Single-use card|cards.html#virtual"] }, { name: "Travel and currency", icon: "plane", page: "travel", items: ["Currency wallets|travel.html#wallets", "Exchange money|travel.html#exchange", "Travel mode|travel.html#trip"], also: ["Buy dollars|travel.html#exchange"] }, { name: "Loans", icon: "coins", page: "loans", items: ["Your loans|loans.html#loans", "Gold loans|loans.html#gold", "Borrow against a deposit|loans.html#deposit", "Loan calculator|loans.html#calculator", "Loan history|loans.html#history"], also: ["Pawning top-up|loans.html#gold", "Pawning part payment|loans.html#gold"] }, { name: "Services", icon: "grid", page: "services", items: ["Cheques|services.html#cheques", "Budget|services.html#budget", "Rates and converter|services.html#rates", "Bank calendar|services.html#calendar", "Branches and ATMs|services.html#branches", "Book a visit|services.html#visit", "Dispute a payment|services.html#dispute", "Messages|services.html#messages", "Help|services.html#help"], also: ["Cheque book request|services.html#cheques", "Stop a cheque|services.html#cheques", "Exchange rates|services.html#rates", "Interest rates|services.html#rates", "Poya days and holidays|services.html#calendar"] }, { name: "Safety", icon: "shield", page: "safety", items: ["Money lock|safety.html#lock", "Freeze everything|safety.html#freeze", "Payment checks|safety.html#checks", "Trusted person|safety.html#trusted", "Is this call real?|safety.html#call"], also: ["Scam check|safety.html#checks", "Name check|safety.html#checks"] }, { name: "Settings", icon: "cog", page: "settings", items: ["Profile|settings.html#profile", "Password|settings.html#password", "Security questions|settings.html#questions", "Codes and sign-in|settings.html#codes", "Limits|settings.html#limits", "Alerts|settings.html#alerts", "Devices|settings.html#devices", "Simple view|settings.html#simple"], also: ["Soft token|settings.html#codes", "Three-factor sign-in|settings.html#codes", "One-time code delivery|settings.html#codes"] }];

const page = document.body.dataset.page;
const parts = (item) => { const [name, href] = item.split("|"); return { name, href }; };
const menuLink = ({ name, href }, extra = "") => `<a href="${href}" data-nav>${name}${extra}</a>`;

const SIMPLE = document.documentElement.classList.contains("simple");
const SIMPLE_MENU = [["Home", "home", "dashboard.html"], ["Send money", "send", "transfer.html#send"], ["Pay a bill", "bill", "bills.html#pay"], ["Account history", "wallet", "accounts.html#history"], ["Your card", "card", "cards.html#card"], ["Is this call real?", "phone", "safety.html#call"], ["Help", "info", "services.html#help"], ["Turn off simple view", "cog", "settings.html#simple"]];
const navMarkup = SIMPLE ? SIMPLE_MENU.map(([name, picture, href]) => `<a class="nav-item" href="${href}" data-simple-link data-nav>${icon(picture)}${name}</a>`).join("") : MENU.map((group, index) => {
  if (!group.items) return `<a class="nav-item" href="${group.href}" ${group.page === page ? 'aria-current="page"' : ""}>${icon(group.icon)}${group.name}</a>`;
  const open = group.page === page;
  return `<div class="nav-group ${open ? "is-active" : ""}"><button type="button" class="nav-item" aria-expanded="${open}" aria-controls="sub-${index}">${icon(group.icon)}${group.name}<span class="chev">${icon("chevron", 18)}</span></button><div class="nav-sub" id="sub-${index}" ${open ? "" : "hidden"}>${group.items.map((item) => menuLink(parts(item))).join("")}</div></div>`;
}).join("");

const main = $("main");
main.classList.add("page");
main.id = "main";
const shell = document.createElement("div");
shell.className = "shell";
shell.innerHTML = ` <aside class="side" id="side" aria-label="Main menu"> <a class="side-brand" href="dashboard.html">${LOGO}</a> <nav class="side-nav">${navMarkup}</nav> <div class="side-foot small"><span class="muted">Need help? Call</span><br><a href="tel:+94112008888">011 2 00 88 88</a></div> </aside> <div class="content"> <header class="top"> <a class="top-logo" href="dashboard.html">${LOGO}</a> <button class="search-open" type="button" aria-label="Find a service">${icon("search")}<span>Find a service</span><kbd>Ctrl K</kbd></button> <button class="icon-btn" type="button" data-privacy aria-pressed="false" aria-label="Hide balances" title="Hide balances">${icon("eye")}</button> <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch between light and dark" title="Light or dark">${icon("moon")}</button> <a class="icon-btn" href="services.html#messages" aria-label="Messages" title="Messages">${icon("mail")}<span id="unread"></span></a> <div class="profile"> <button type="button" aria-expanded="false" aria-label="Your account menu"><span class="avatar">${initials(db.user.name)}</span></button> <div class="profile-menu" hidden> <div><strong>${db.user.name}</strong><p class="small muted">Last sign-in today at 08:30<br>Password expires in 120 days</p></div> <a href="settings.html#profile">Your profile</a> <a href="settings.html#password">Change password</a> <div class="lang-row" data-lang-row></div> <a href="../index.html" data-signout>Sign out</a> </div> </div> </header> </div> <button class="scrim" type="button" aria-label="Close menu"></button> <nav class="dock" aria-label="Quick menu"> <a href="dashboard.html" data-dock="home">${icon("home")}Home</a> <a href="transfer.html#send" data-dock="send">${icon("send")}Send</a> <a href="qr.html#scan" data-dock="qr">${icon("qr")}Scan</a> <a href="bills.html#pay" data-dock="bills">${icon("bill")}Pay</a> <button type="button" data-menu>${icon("menu")}Menu</button> </nav>`;
document.body.prepend(shell);
$(".content", shell).append(main);
main.insertAdjacentHTML("afterend", '<p class="concept page" style="padding-top:0">Concept redesign, not affiliated with Seylan Bank PLC. All people, accounts and amounts are made up.</p>');

if (db.safety.frozen) main.insertAdjacentHTML("beforebegin", `<p class="frozen-strip">${icon("lock", 18)}<span>Everything is frozen</span><a href="safety.html#freeze">Unfreeze</a></p>`);

const finder = document.createElement("dialog");
finder.className = "finder";
finder.setAttribute("aria-label", "Find a service");
finder.innerHTML = '<input type="search" placeholder="Try “cheque book” or “interest”" aria-label="Find a service"><ul></ul>';
document.body.append(finder);
const services = MENU.flatMap((group) => group.items ? [...group.items, ...(group.also || [])].map((item) => ({ ...parts(item), group: group.name })) : [{ name: group.name, href: group.href, group: "" }]);
const listServices = () => {
  const words = $("input", finder).value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = services.filter((service) => words.every((word) => `${inEveryLanguage(service.name)} ${inEveryLanguage(service.group)}`.includes(word))).sort((a, b) => words.every((word) => inEveryLanguage(b.name).includes(word)) - words.every((word) => inEveryLanguage(a.name).includes(word)));
  $("ul", finder).innerHTML = found.length ? found.map((service) => `<li>${menuLink(service, `<span>${service.group}</span>`)}</li>`).join("") : '<li class="empty"><h3>No service matches that</h3>Try a shorter word, like “loan” or “bill”.</li>';
};
const openFinder = () => { $("input", finder).value = ""; listServices(); finder.showModal(); loadWords().then(listServices); };
$("input", finder).addEventListener("input", listServices);
finder.addEventListener("keydown", (event) => {
  const options = $$("li a, li button", finder);
  const at = options.indexOf(document.activeElement);
  if (event.key === "Enter" && event.target.matches("input")) { event.preventDefault(); options[0]?.click(); }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const next = at + (event.key === "ArrowDown" ? 1 : -1);
    (next < 0 ? $("input", finder) : options[Math.min(next, options.length - 1)])?.focus();
  }
});

const toggleSide = (open) => document.body.classList.toggle("side-open", open);
const leaveSide = () => {
  if (!document.body.classList.contains("side-open")) return;
  toggleSide(false);
  $("[data-menu]").focus();
};
const profileMenu = $(".profile-menu");
const toggleProfile = (open) => { profileMenu.hidden = !open; $(".profile > button").setAttribute("aria-expanded", open); };
const setPrivacy = (on) => {
  document.documentElement.classList.toggle("hide-money", on);
  const button = $("[data-privacy]");
  button.innerHTML = icon(on ? "eyeOff" : "eye");
  button.setAttribute("aria-pressed", on);
  try { localStorage.setItem("seylan-privacy", on ? "1" : ""); } catch { return; }
};
try { setPrivacy(localStorage.getItem("seylan-privacy") === "1"); } catch { setPrivacy(false); }

document.addEventListener("click", (event) => {
  const hit = (selector) => event.target.closest(selector);
  const expander = hit(".side-nav [aria-expanded]");
  if (expander) {
    const open = expander.getAttribute("aria-expanded") !== "true";
    expander.setAttribute("aria-expanded", open);
    $(`#${expander.getAttribute("aria-controls")}`).hidden = !open;
  }
  if (hit("[data-nav]")) { if (finder.open) finder.close(); toggleSide(false); }
  if (hit(".search-open")) openFinder();
  if (event.target === finder) finder.close();
  if (hit("[data-menu]")) { toggleSide(true); $(".side-brand").focus(); }
  if (hit(".scrim")) leaveSide();
  if (hit("[data-privacy]")) setPrivacy(!document.documentElement.classList.contains("hide-money"));
  if (hit("[data-signout]")) sessionStorage.removeItem(store.key);
  toggleProfile(Boolean(hit(".profile > button")) && profileMenu.hidden);
});
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); if (!finder.open) openFinder(); }
  if (event.key === "Escape") { leaveSide(); toggleProfile(false); }
});

const markCurrent = () => {
  const file = location.pathname.split("/").pop();
  const first = MENU.find((group) => group.page === page)?.items?.[0].split("#")[1];
  const view = { "new-standing": "standing" }[location.hash.slice(1)] || location.hash.slice(1) || first;
  $$(".nav-sub a, [data-simple-link]").forEach((link) => link.getAttribute("href") === `${file}#${view}` || link.getAttribute("href") === file ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current"));
  const nav = $(".side-nav");
  const spot = $(".nav-sub [aria-current]", nav)?.getBoundingClientRect();
  if (spot && spot.bottom > nav.getBoundingClientRect().bottom) nav.scrollTop += spot.bottom - nav.getBoundingClientRect().bottom + 16;
  const dock = page === "transfer" ? "send" : page;
  $$("[data-dock]").forEach((link) => link.dataset.dock === dock ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current"));
};
const showUnread = () => {
  const count = db.mail.filter((item) => item.unread).length;
  $("#unread").innerHTML = count ? `<span class="badge">${count}<span class="sr-only"> unread</span></span>` : "";
};
addLanguageButton();
showUnread();
markCurrent();
window.addEventListener("hashchange", markCurrent);
