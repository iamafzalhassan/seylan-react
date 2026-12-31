const PURPOSES = ["Personal use", "Family support", "Rent", "Education", "Medical", "Goods and services"];
const BANKS = ["Seylan Bank", "Bank of Ceylon", "Commercial Bank", "Hatton National Bank", "NDB Bank", "People’s Bank", "Sampath Bank"];
const VIEWS = { send: "Send money", beneficiaries: "Beneficiaries", history: "Transfer history", scheduled: "Scheduled transfers", standing: "Standing orders", "new-standing": "New standing order" };
const sendable = db.accounts.filter((account) => !account.fixed);

const freshDraft = () => ({ step: 1, from: "salary", kind: "saved", own: "", person: "", number: "", name: "", type: "account", bank: "Seylan Bank", branch: "", speed: "CEFTS", keep: false, amount: "", when: "now", date: "", theirRef: "", yourRef: "", purpose: "" });
let draft = freshDraft();
const asked = new URLSearchParams(location.search).get("to");
if (db.people.some((person) => person.id === asked)) draft.person = asked;

const amountOf = () => Number(String(draft.amount).replace(/,/g, "")) || 0;
const options = (list, chosen, first) => `${first ? `<option value="">${first}</option>` : ""}${list.map((item) => `<option ${item === chosen ? "selected" : ""}>${esc(item)}</option>`).join("")}`;
const errorSlot = (name) => `<span class="error" data-error="${name}" role="alert"></span>`;
const otherBank = () => draft.kind !== "own" && recipient() && recipient().bank !== "Seylan Bank";
const sentToday = () => db.transfers.filter((t) => t.date === today() && t.status === "Sent" && t.kind !== "own").reduce((sum, t) => sum + t.amount, 0);
const recipient = () => {
  if (draft.kind === "own") {
    const account = accountById(draft.own);
    return account && { name: account.name, number: account.number, bank: "Seylan Bank", minor: account.minor };
  }
  if (draft.kind === "saved") return db.people.find((person) => person.id === draft.person);
  return (draft.name || draft.number) ? { name: draft.name, number: digits(draft.number), bank: draft.bank, branch: draft.branch, type: draft.type } : null;
};

const tabs = (view) => `<div class="page-head"><h1>${VIEWS[view]}</h1>${view === "beneficiaries" ? `<div class="actions"><button class="btn btn-primary" type="button" data-add>${icon("plus", 18)}Add beneficiary</button></div>` : view === "standing" ? `<div class="actions"><a class="btn btn-primary" href="#new-standing">${icon("plus", 18)}New standing order</a></div>` : ""}</div> <nav class="tabs" aria-label="Transfers">${Object.entries(VIEWS).filter(([id]) => id !== "new-standing").map(([id, name]) => `<a href="#${id}" ${id === view || (id === "standing" && view === "new-standing") ? 'aria-current="page"' : ""}>${name}</a>`).join("")}</nav>`;

const accountPick = (account, field) => `<label class="pick"><input type="radio" name="${field}" value="${account.id}" ${draft[field] === account.id ? "checked" : ""}><span class="swatch mesh ${account.mesh}"></span><div><p class="truncate">${account.name}</p><p class="small muted">${money(account.balance)}</p></div></label>`;

const recipientFields = () => {
  if (draft.kind === "own") {
    return `<div class="field"><div class="picks">${sendable.filter((account) => account.id !== draft.from).map((account) => accountPick(account, "own")).join("")}</div>${errorSlot("own")}</div> ${accountById(draft.own)?.minor ? `<p class="note note-warn">${icon("alert")}<span>Money sent to a child’s account can’t be moved back.</span></p>` : ""}`;
  }
  if (draft.kind === "saved") {
    return db.people.length ? `<div class="field"><div class="picks">${db.people.map((person) => `<label class="pick"><input type="radio" name="person" value="${esc(person.id)}" ${draft.person === person.id ? "checked" : ""}><span class="avatar">${esc(initials(person.name))}</span><div><p class="truncate">${esc(person.name)}</p><p class="small muted truncate">${esc(person.bank)} ${mask(person.number)}</p></div></label>`).join("")}</div>${errorSlot("person")}</div>` : `<div class="field"><div class="empty"><h3>No saved beneficiaries</h3>Choose “Someone new” to enter their details.</div>${errorSlot("person")}</div>`;
  }
  return ` <div class="segment" role="radiogroup" aria-label="Where the money goes"> <label><input type="radio" name="type" value="account" ${draft.type === "account" ? "checked" : ""}>Bank account</label> <label><input type="radio" name="type" value="card" ${draft.type === "card" ? "checked" : ""}>Credit card</label> </div> <div class="grid-2"> <div class="field"><label for="bank">Bank</label><select class="input" id="bank" name="bank">${options(BANKS, draft.bank)}</select></div> ${draft.bank === "Seylan Bank" ? "" : `<div class="field"><label for="branch">Branch</label><input class="input" id="branch" name="branch" value="${esc(draft.branch)}">${errorSlot("branch")}</div>`} <div class="field"><label for="number">${draft.type === "card" ? "Card number" : "Account number"}</label><input class="input" id="number" name="number" inputmode="numeric" autocomplete="off" value="${esc(draft.number)}">${errorSlot("number")}</div> <div class="field"><label for="name">Name on the ${draft.type}</label><input class="input" id="name" name="name" autocomplete="off" value="${esc(draft.name)}">${errorSlot("name")}</div> </div> <label class="check"><input type="checkbox" name="keep" ${draft.keep ? "checked" : ""}>Save to my beneficiaries</label>`;
};

const slip = () => {
  const to = recipient();
  const from = accountById(draft.from);
  const amount = amountOf();
  return `<div class="slip-top mesh ${from.mesh}">${RIBBON}<p>You’re sending</p><p class="slip-amt">${money(amount)}</p></div> <dl class="slip-body facts"> <div><dt>From</dt><dd>${from.name}<small>${mask(from.number)}</small></dd></div> <div><dt>To</dt><dd>${to ? `${esc(to.name || "New recipient")}<small>${esc(to.bank)} ${to.number ? mask(to.number) : ""}</small>` : '<span class="muted">Not chosen yet</span><small>&nbsp;</small>'}</dd></div> <div><dt>When</dt><dd>${draft.when === "now" ? "Now" : draft.date ? showDay(draft.date) : '<span class="muted">Pick a date</span>'}</dd></div> <div><dt>${draft.when === "now" ? "Left after this" : "Balance today"}</dt><dd>${money(draft.when === "now" ? from.balance - amount : from.balance, from.balance < amount && draft.when === "now" ? "Short by LKR " : "LKR ").replace("LKR -", "LKR ")}</dd></div> </dl>`;
};

const stepper = () => `<ol class="steps">${["Details", "Review", "Done"].map((name, i) => `<li ${draft.step === i + 1 ? 'aria-current="step"' : ""} class="${draft.step > i + 1 ? "past" : ""}"><i>${i + 1}</i>${name}</li>`).join("")}</ol>`;

const detailsStep = () => ` <form id="send-form" novalidate autocomplete="off"> <fieldset class="form-block"><legend>From</legend><div class="picks">${payers().map((account) => accountPick(account, "from")).join("")}</div></fieldset> <fieldset class="form-block"><legend>To</legend> <div class="segment" role="radiogroup" aria-label="Who you’re paying"> ${[["saved", "Beneficiary"], ["new", "Someone new"], ["own", "My accounts"]].map(([id, name]) => `<label><input type="radio" name="kind" value="${id}" ${draft.kind === id ? "checked" : ""}>${name}</label>`).join("")} </div> <div id="recipient" class="form-block">${recipientFields()}</div> </fieldset> <fieldset class="form-block"><legend>Amount</legend> <div class="field"><label class="amount"><span>LKR</span><input name="amount" inputmode="decimal" placeholder="0.00" aria-label="Amount in rupees" value="${esc(draft.amount)}"></label><div class="quick">${[5000, 10000, 25000, 50000].map((n) => `<button class="btn btn-small" type="button" data-quick="${n}">${n.toLocaleString("en-LK")}</button>`).join("")}</div>${errorSlot("amount")}</div> </fieldset> <fieldset class="form-block"><legend>When</legend> <div class="segment" role="radiogroup" aria-label="When to send"><label><input type="radio" name="when" value="now" ${draft.when === "now" ? "checked" : ""}>Now</label><label><input type="radio" name="when" value="later" ${draft.when === "later" ? "checked" : ""}>On a later date</label></div> <div class="field" id="date-field" ${draft.when === "later" ? "" : "hidden"}><label for="date">Send on</label><input class="input" id="date" name="date" type="date" min="${isoDay(daysFromNow(1))}" value="${draft.date}" style="max-width:240px">${errorSlot("date")}</div> </fieldset> <fieldset class="form-block" id="speed-block" ${otherBank() ? "" : "hidden"}><legend>How fast</legend> <div class="picks">${[["CEFTS", "Instant", "CEFTS, up to LKR 5 million"], ["SLIPS", "Not urgent", "SLIPS, processed in batches"]].map(([id, name, text]) => `<label class="pick"><input type="radio" name="speed" value="${id}" ${draft.speed === id ? "checked" : ""}><div><p>${name}</p><p class="small muted">${text}</p></div></label>`).join("")}</div> </fieldset> <fieldset class="form-block"><legend>Notes</legend> <div class="grid-2"> <div class="field" data-external><label for="purpose">Purpose</label><select class="input" id="purpose" name="purpose">${options(PURPOSES, draft.purpose, "Choose a purpose")}</select>${errorSlot("purpose")}</div> <div class="field" data-external><label for="theirRef">Reference they’ll see</label><input class="input" id="theirRef" name="theirRef" value="${esc(draft.theirRef)}">${errorSlot("theirRef")}</div> <div class="field"><label for="yourRef">Your own reference <span class="muted">(optional)</span></label><input class="input" id="yourRef" name="yourRef" value="${esc(draft.yourRef)}"></div> </div> </fieldset> <div class="form-actions"><button class="btn btn-primary" type="submit">Review transfer</button><button class="btn" type="button" data-reset>Clear</button></div> </form>`;

const facts = () => {
  const to = recipient();
  const from = accountById(draft.from);
  return `<dl class="facts"> <div><dt>Amount</dt><dd>${money(amountOf())}</dd></div> <div><dt>From</dt><dd>${from.name}<small>${from.number}</small></dd></div> <div><dt>To</dt><dd>${esc(to.name)}<small>${esc(to.number)}</small></dd></div> <div><dt>Bank</dt><dd>${esc(to.bank)}${to.branch ? `<small>${esc(to.branch)}</small>` : ""}</dd></div> <div><dt>When</dt><dd>${draft.when === "now" ? "Now" : showDay(draft.date)}</dd></div> ${otherBank() ? `<div><dt>Sent through</dt><dd>${draft.speed}</dd></div>` : ""} ${draft.kind === "own" ? "" : `<div><dt>Purpose</dt><dd>${esc(draft.purpose)}</dd></div><div><dt>Reference they’ll see</dt><dd>${esc(draft.theirRef)}</dd></div>`} ${draft.yourRef ? `<div><dt>Your reference</dt><dd>${esc(draft.yourRef)}</dd></div>` : ""} ${draft.ref ? `<div><dt>Transfer ID</dt><dd>${draft.ref}</dd></div>` : ""} </dl>`;
};

const reviewStep = () => `<h2 tabindex="-1">Check the details</h2>${facts()} ${draft.kind === "new" && db.safety.names ? nameNote(recipient()) : ""} <p class="note note-warn" style="margin-top:14px">${icon("alert")}<span>A transfer can’t be reversed. If it reaches the wrong account, getting it back depends on that person agreeing to return it.</span></p> <div class="form-actions"><button class="btn btn-primary" type="button" data-confirm>${draft.when === "now" ? "Send" : "Schedule"} LKR ${plain(amountOf())}</button><button class="btn" type="button" data-edit>Edit details</button></div>`;

const doneStep = () => `<div class="done"><span class="done-mark">${icon("check", 28)}</span><h2 tabindex="-1" style="font-size:24px">${draft.when === "now" ? "Money sent" : "Transfer scheduled"}</h2><p class="muted">${draft.when === "now" ? "This was a demo transfer. No real money moved." : `It will go out on ${showDay(draft.date)}. This was a demo, so no real money will move.`}</p></div>${facts()} <div class="form-actions"><button class="btn btn-primary" type="button" data-reset>Send another</button>${draft.when === "now" ? `<button class="btn" type="button" data-receipt="${draft.ref}">View receipt</button>` : ""}<a class="btn" href="dashboard.html">Go to home</a></div>`;

const updateSlip = () => { const node = $("#slip"); if (node) node.innerHTML = slip(); };
const updateNotes = () => $$("[data-external]").forEach((node) => { node.hidden = draft.kind === "own"; });

const renderSend = (focus) => {
  main.innerHTML = `${tabs("send")}<div class="${draft.step === 3 ? "" : "send"}"><section class="panel" ${draft.step === 3 ? 'style="max-width:680px"' : ""}>${stepper()}${[detailsStep, reviewStep, doneStep][draft.step - 1]()}</section>${draft.step === 3 ? "" : `<aside class="slip" id="slip" aria-label="Transfer summary">${slip()}</aside>`}</div>`;
  updateNotes();
  if (focus) { window.scrollTo(0, 0); $("section.panel h2")?.focus({ preventScroll: true }); }
};

const checkDraft = (form) => {
  const amount = amountOf();
  const from = accountById(draft.from);
  const later = draft.when === "later";
  return showErrors(form, { own: draft.kind === "own" && !draft.own ? "Choose an account." : "", person: draft.kind === "saved" && !recipient() ? "Choose a beneficiary." : "", branch: draft.kind === "new" && draft.bank !== "Seylan Bank" && !draft.branch.trim() ? "Enter the branch." : "", number: draft.kind === "new" && !/^\d{6,19}$/.test(digits(draft.number)) ? "Enter 6 to 19 digits." : "", name: draft.kind === "new" && !draft.name.trim() ? "Enter the name on the account." : "", amount: db.safety.frozen ? FROZEN : !(amount > 0) ? "Enter an amount." : !later && amount > from.balance ? `That’s more than the LKR ${plain(from.balance)} in ${from.name}.` : otherBank() && draft.speed === "CEFTS" && amount > 5000000 ? "CEFTS allows up to LKR 5,000,000 per transfer. Choose SLIPS or send less." : !later && draft.kind !== "own" && sentToday() + amount > db.settings.limit ? `That would pass your daily limit. You can send LKR ${plain(Math.max(0, db.settings.limit - sentToday()))} more today, or change it in Settings.` : "", date: later && !(draft.date >= isoDay(daysFromNow(1))) ? "Choose a date from tomorrow onwards." : "", purpose: draft.kind !== "own" && !draft.purpose ? "Choose a purpose." : "", theirRef: draft.kind !== "own" && !draft.theirRef.trim() ? "Enter a reference." : "" });
};

const confirmTransfer = async (button) => {
  if (draft.kind !== "own" && risky(recipient(), amountOf()) && !(await askScam(recipient(), amountOf()))) return;
  if (!(await (draft.kind === "own" ? busy(button) : askCode()))) return;
  if (draft.kind !== "own" && db.safety.trusted && amountOf() >= db.safety.trusted.from && !(await askTrusted(`Send LKR ${plain(amountOf())} to ${esc(recipient().name)}`))) return;
  const to = recipient();
  const from = accountById(draft.from);
  const amount = amountOf();
  const now = draft.when === "now";
  const day = today();
  draft.ref = makeRef("SEY");
  if (now) {
    from.balance = cents(from.balance - amount);
    db.activity.unshift({ date: day, name: to.name, kind: draft.kind === "own" ? "Own transfer" : "Transfer", account: from.id, amount: -amount });
    if (draft.kind === "own") {
      accountById(draft.own).balance = cents(accountById(draft.own).balance + amount);
      db.activity.unshift({ date: day, name: from.name, kind: "Own transfer", account: draft.own, amount });
    }
  }
  db.transfers.unshift({ ref: draft.ref, date: now ? day : draft.date, from: from.id, to: to.name, number: to.number, bank: to.bank, branch: to.branch, kind: draft.kind, amount, status: now ? "Sent" : "Scheduled", purpose: draft.kind === "own" ? "" : draft.purpose, theirRef: draft.kind === "own" ? "" : draft.theirRef, yourRef: draft.yourRef });
  if (draft.kind === "new" && draft.keep && !savedAs(to.number)) db.people.push({ id: `p${Date.now()}`, name: draft.name.trim(), number: digits(draft.number), bank: draft.bank, branch: draft.bank === "Seylan Bank" ? "" : draft.branch.trim(), type: draft.type });
  store.save();
  draft.step = 3;
  renderSend(true);
};

const people = { query: "" };
const savedAs = (number, id) => db.people.some((person) => person.number === number && person.id !== id);
const peopleRows = () => {
  const found = db.people.filter((person) => `${person.name} ${person.bank} ${person.number}`.toLowerCase().includes(people.query.toLowerCase()));
  return found.length ? found.map((person) => `<div class="list-row" style="flex-wrap:wrap"><span class="avatar">${esc(initials(person.name))}</span><div style="flex:1 1 180px"><p class="truncate">${esc(person.name)}</p><p class="small muted">${esc(person.bank)}${person.branch ? `, ${esc(person.branch)}` : ""}<br>${esc(person.number)}</p></div><div class="actions" style="width:auto"><button class="btn btn-small" type="button" data-pay="${esc(person.id)}">Send</button><button class="btn btn-small" type="button" data-edit-person="${esc(person.id)}" aria-label="Edit ${esc(person.name)}">Edit</button><button class="btn btn-small" type="button" data-remove="${esc(person.id)}" aria-label="Delete ${esc(person.name)}">Delete</button></div></div>`).join("") : `<div class="empty"><h3>${db.people.length ? "No one matches that" : "No beneficiaries yet"}</h3>${db.people.length ? "Check the spelling, or search by bank." : "Add someone to pay them faster next time."}</div>`;
};
const renderPeople = () => {
  main.innerHTML = `${tabs("beneficiaries")}<section class="panel"><input class="input" type="search" id="people-search" placeholder="Search by name, bank or number" aria-label="Search beneficiaries" value="${esc(people.query)}" style="max-width:420px;margin-bottom:10px"><div id="people">${peopleRows()}</div></section>`;
};

const dialog = document.createElement("dialog");
document.body.append(dialog);
const editPerson = (person) => {
  const value = person || { name: "", number: "", bank: "Seylan Bank", branch: "", type: "account" };
  dialog.innerHTML = `<h2>${person ? "Edit beneficiary" : "Add beneficiary"}</h2><form id="person-form" data-id="${esc(value.id || "")}" novalidate autocomplete="off"> <div class="segment" role="radiogroup" aria-label="Where the money goes" style="justify-self:start"><label><input type="radio" name="type" value="account" ${value.type === "account" ? "checked" : ""}>Bank account</label><label><input type="radio" name="type" value="card" ${value.type === "card" ? "checked" : ""}>Credit card</label></div> <div class="field"><label for="p-name">Name</label><input class="input" id="p-name" name="name" value="${esc(value.name)}">${errorSlot("name")}</div> <div class="field"><label for="p-bank">Bank</label><select class="input" id="p-bank" name="bank">${options(BANKS, value.bank)}</select></div> <div class="field" id="p-branch-field" ${value.bank === "Seylan Bank" ? "hidden" : ""}><label for="p-branch">Branch</label><input class="input" id="p-branch" name="branch" value="${esc(value.branch)}">${errorSlot("branch")}</div> <div class="field"><label for="p-number">Account or card number</label><input class="input" id="p-number" name="number" inputmode="numeric" value="${esc(value.number)}">${errorSlot("number")}</div> <div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">${person ? "Save changes" : "Add beneficiary"}</button></div></form>`;
  nameDialog(dialog);
  dialog.showModal();
};
const removePerson = (person) => {
  dialog.innerHTML = `<h2>Delete ${esc(person.name)}?</h2><p class="muted" style="margin-top:8px">You’ll need to enter their details again to pay them. Past transfers stay in your history.</p><div class="form-actions" style="margin-top:22px"><button class="btn" type="button" data-close>Keep</button><button class="btn btn-primary" type="button" data-remove-yes="${esc(person.id)}">Delete</button></div>`;
  nameDialog(dialog);
  dialog.showModal();
};
dialog.addEventListener("change", (event) => { if (event.target.name === "bank") $("#p-branch-field").hidden = event.target.value === "Seylan Bank"; });
dialog.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const values = Object.fromEntries(new FormData(form));
  values.number = digits(values.number);
  values.name = values.name.trim();
  values.branch = values.bank === "Seylan Bank" ? "" : values.branch.trim();
  if (showErrors(form, { name: values.name ? "" : "Enter a name.", branch: values.bank !== "Seylan Bank" && !values.branch ? "Enter the branch." : "", number: !/^\d{6,19}$/.test(values.number) ? "Enter 6 to 19 digits." : savedAs(values.number, form.dataset.id) ? "You’ve already saved this account." : "" })) return;
  if (!(await busy(event))) return;
  const existing = db.people.find((person) => person.id === form.dataset.id);
  if (existing) Object.assign(existing, values);
  else db.people.push({ id: `p${Date.now()}`, ...values });
  store.save();
  dialog.close();
  people.query = "";
  renderPeople();
  toast(existing ? "Changes saved" : "Beneficiary added");
});

const filters = { query: "", from: "", kind: "", start: isoDay(daysFromNow(-30)), end: "" };
const KINDS = { own: "My accounts", saved: "Beneficiary", new: "Someone new" };
const historyRows = () => {
  const found = db.transfers.filter((t) => `${t.to} ${t.ref} ${t.bank} ${t.number}`.toLowerCase().includes(filters.query.toLowerCase()) && (!filters.from || t.from === filters.from) && (!filters.kind || t.kind === filters.kind) && t.status !== "Scheduled" && (!filters.start || t.date >= filters.start) && (!filters.end || t.date <= filters.end)).sort((a, b) => b.date.localeCompare(a.date));
  return found.length ? `<div class="table-wrap"><table class="stack"><thead><tr><th>To</th><th>From</th><th>Date</th><th>Transfer ID</th><th>Status</th><th class="num">Amount</th></tr></thead><tbody>${found.map((t) => `<tr><td>${esc(t.to)}<p class="small muted">${esc(t.bank)} ${mask(t.number)}</p></td><td>${accountById(t.from).name}</td><td>${showDay(t.date)}</td><td><button class="link" type="button" data-transfer="${t.ref}" aria-label="Details of transfer ${t.ref}">${t.ref}</button></td><td><span class="chip ${t.status === "Sent" ? "" : "chip-wait"}">${t.status}</span></td><td class="num">${money(t.amount)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty"><h3>No transfers match</h3>Try a wider date range or clear a filter.</div>';
};
const showTransfer = (t) => askDialog(`<h2>Transfer to ${esc(t.to)}</h2><p class="acct-bal" style="margin-top:10px">${money(t.amount)}</p><dl class="facts" style="margin-top:8px">${factRows([["Status", t.status], ["Date", showDay(t.date)], ["From", accountById(t.from).name, accountById(t.from).number], ["To", t.to, t.number], ["Bank", t.bank, t.branch], ["Type", KINDS[t.kind]], ["Purpose", t.purpose], ["Reference they’ll see", t.theirRef], ["Your reference", t.yourRef], ["Transfer ID", t.ref]].filter((row) => row[1]))}</dl><div class="form-actions" style="margin-top:18px"><button class="btn" type="button" data-close>Close</button>${t.status === "Sent" ? `<button class="btn btn-primary" type="button" data-receipt="${t.ref}">View receipt</button>` : ""}</div>`);
main.addEventListener("click", (event) => {
  const button = event.target.closest("[data-transfer]");
  if (button) showTransfer(db.transfers.find((t) => t.ref === button.dataset.transfer));
});
const renderHistory = () => {
  main.innerHTML = `${tabs("history")}<section class="panel"><form class="filters" id="filters"> <div class="field"><label for="f-query">Search</label><input class="input" id="f-query" name="query" type="search" placeholder="Name, bank, account number or ID" value="${esc(filters.query)}"></div> <div class="field"><label for="f-from">From account</label><select class="input" id="f-from" name="from"><option value="">All</option>${sendable.map((account) => `<option value="${account.id}" ${filters.from === account.id ? "selected" : ""}>${account.name}</option>`).join("")}</select></div> <div class="field"><label for="f-kind">Sent to</label><select class="input" id="f-kind" name="kind"><option value="">Anyone</option>${Object.entries(KINDS).map(([id, name]) => `<option value="${id}" ${filters.kind === id ? "selected" : ""}>${name}</option>`).join("")}</select></div> <div class="field"><label for="f-start">Start date</label><input class="input" id="f-start" name="start" type="date" value="${filters.start}"></div> <div class="field"><label for="f-end">End date</label><input class="input" id="f-end" name="end" type="date" value="${filters.end}"></div> </form><div id="history">${historyRows()}</div></section>`;
};

const render = () => {
  const view = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "send";
  ({ send: renderSend, beneficiaries: renderPeople, history: renderHistory, scheduled: renderScheduled, standing: renderStanding, "new-standing": renderNewStanding })[view]();
  showTab();
  setTitle(VIEWS[view]);
};

main.addEventListener("input", (event) => {
  const { name, value, type, checked, id } = event.target;
  if (id === "people-search") { people.query = value; $("#people").innerHTML = peopleRows(); return; }
  if (event.target.closest("#filters")) { filters[name] = value; $("#history").innerHTML = historyRows(); return; }
  const form = event.target.closest("#send-form");
  if (!form || !(name in draft)) return;
  draft[name] = type === "checkbox" ? checked : value;
  setError(form, name, "");
  if (name === "from" && draft.own === value) draft.own = "";
  if (["from", "kind", "own", "type", "bank"].includes(name)) {
    $("#recipient").innerHTML = recipientFields();
    if (["own", "type", "bank"].includes(name)) (type === "radio" ? $(`#recipient [name="${name}"]:checked`) : $(`#recipient [name="${name}"]`))?.focus();
  }
  if (name === "kind") updateNotes();
  if (name === "when") $("#date-field").hidden = value === "now";
  $("#speed-block").hidden = !otherBank();
  updateSlip();
});
main.addEventListener("focusout", (event) => {
  if (event.target.name === "amount" && amountOf() > 0) { draft.amount = plain(amountOf()); event.target.value = draft.amount; }
});
main.addEventListener("submit", (event) => {
  event.preventDefault();
  if (event.target.id === "send-form" && !checkDraft(event.target)) { draft.step = 2; renderSend(true); }
});
document.addEventListener("click", async (event) => {
  const hit = (selector) => event.target.closest(selector);
  const person = (key) => db.people.find((item) => item.id === hit(`[data-${key}]`).getAttribute(`data-${key}`));
  if (hit("[data-quick]")) { draft.amount = plain(hit("[data-quick]").dataset.quick); $('[name="amount"]').value = draft.amount; setError($("#send-form"), "amount", ""); updateSlip(); }
  if (hit("[data-reset]")) { draft = freshDraft(); renderSend(true); }
  if (hit("[data-edit]")) { draft.step = 1; renderSend(true); }
  if (hit("[data-confirm]")) confirmTransfer(hit("[data-confirm]"));
  if (hit("[data-add]")) editPerson();
  if (hit("[data-edit-person]")) editPerson(person("edit-person"));
  if (hit("[data-remove]")) removePerson(person("remove"));
  if (hit("[data-pay]")) { draft = { ...freshDraft(), person: person("pay").id }; location.hash = "send"; }
  if (hit("[data-close]")) dialog.close();
  if (hit("[data-remove-yes]")) { if (!(await busy(hit("[data-remove-yes]")))) return; db.people = db.people.filter((item) => item !== person("remove-yes")); store.save(); dialog.close(); renderPeople(); toast("Beneficiary deleted"); }
});
window.addEventListener("hashchange", () => { if (draft.step === 3) draft = freshDraft(); render(); window.scrollTo(0, 0); });
render();
