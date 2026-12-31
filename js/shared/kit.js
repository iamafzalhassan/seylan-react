const FX = [["USD", "US dollar", 301.5, 309.2], ["EUR", "Euro", 346.1, 358.4], ["GBP", "British pound", 397.8, 411.6], ["AUD", "Australian dollar", 194.2, 203.5], ["AED", "UAE dirham", 81.4, 84.9], ["INR", "Indian rupee", 3.35, 3.62], ["JPY", "Japanese yen", 1.94, 2.05]];
const pct = (part, whole) => whole ? Math.round(part / whole * 100) : 0;
const today = () => isoDay(new Date());
const digits = (value) => String(value).replace(/[\s,-]/g, "");
const toNumber = (value) => Number(String(value).replace(/,/g, "")) || 0;
const withCommas = (text) => {
  const [whole, ...rest] = text.replace(/[^\d.]/g, "").split(".");
  const units = whole.replace(/^0+(?=\d)/, "").slice(0, 12).replace(/\B(?=(\d{3})+$)/g, ",");
  return rest.length ? `${units || "0"}.${rest.join("").slice(0, 2)}` : units;
};
const isMoneyBox = (node) => node.matches?.('input[inputmode="decimal"]');
document.addEventListener("beforeinput", (event) => {
  const box = event.target;
  if (!isMoneyBox(box) || box.selectionStart !== box.selectionEnd) return;
  const at = box.selectionStart;
  if (event.inputType === "deleteContentBackward" && box.value[at - 1] === ",") box.setSelectionRange(at - 1, at - 1);
  if (event.inputType === "deleteContentForward" && box.value[at] === ",") box.setSelectionRange(at + 1, at + 1);
}, true);
document.addEventListener("input", (event) => {
  const box = event.target;
  if (!isMoneyBox(box)) return;
  const next = withCommas(box.value);
  if (next === box.value) return;
  const at = Math.min(withCommas(box.value.slice(0, box.selectionStart)).replace(/,/g, "").length, next.replace(/,/g, "").length);
  let caret = 0;
  for (let passed = 0; passed < at; caret += 1) if (next[caret] !== ",") passed += 1;
  box.value = next;
  box.setSelectionRange(caret, caret);
}, true);
const makeRef = (prefix) => `${prefix}-${20000 + (db.counter = (db.counter || 600) + 1)}`;
const spendable = () => db.accounts.filter((account) => !account.fixed);
const payers = () => spendable().filter((account) => !account.minor);
const payable = () => [...payers(), ...db.linked];
const showMonth = (value) => new Date(`${value}-01T00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const overBillLimit = (amount) => {
  const spent = db.payments.filter((item) => item.date === today() && item.group !== "Giving").reduce((sum, item) => sum + item.amount, 0);
  return spent + amount > db.settings.billLimit ? "That would pass your daily bill limit. You can change it in Settings." : "";
};
const chip = (text) => `<span class="chip ${{ Sent: "", Paid: "", Active: "", Approved: "", Ready: "", Cleared: "", Open: "", Booked: "", Collected: "", "In your account": "" }[text] ?? "chip-wait"}">${esc(text)}</span>`;
const note = (text, warn) => `<p class="note ${warn ? "note-warn" : ""}">${icon(warn ? "alert" : "info")}<span>${text}</span></p>`;
const emptyState = (title, text) => `<div class="empty"><h3>${title}</h3>${text}</div>`;
const meter = (used, label) => `<div class="meter" role="img" aria-label="${label}"><i style="width:${Math.min(100, used)}%"></i></div>`;
const toggleRow = (name, title, text, on) => `<label class="list-row toggle-row"><div><p>${title}</p><p class="small muted">${text}</p></div><input class="switch" type="checkbox" role="switch" name="${name}" ${on ? "checked" : ""}></label>`;

const table = (heads, rows, empty = ["Nothing here yet", "New items will show up here."]) => rows.length ? `<div class="table-wrap"><table class="stack"><thead><tr>${heads.map((head) => `<th class="${head.includes("#") ? "num" : ""}">${head.replace(/[#~]/g, "")}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<td class="${heads[i].includes("#") ? "num" : ""}">${heads[i].includes("~") ? `<span class="cell-label">${heads[i].replace(/[#~]/g, "")}</span> ` : ""}${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : emptyState(...empty);

const centreTab = () => {
  const bar = $(".tabs");
  const tab = bar && $("[aria-current]", bar);
  if (tab) bar.scrollLeft += tab.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - tab.offsetWidth) / 2;
};
const showTab = () => { centreTab(); queueMicrotask(centreTab); };
document.fonts.addEventListener("loadingdone", centreTab);

const SMALL_WORDS = /^(a|an|and|or|to|from|in)$/;
const titleCase = (name) => name.replace(/[^\s-]+/g, (word, at) => (at && at + word.length < name.length && SMALL_WORDS.test(word) ? word : word[0].toUpperCase() + word.slice(1)));
const setTitle = (name) => { document.title = `${titleCase(name)} | Seylan Concept Redesign`; };

const FROZEN = "Everything is frozen. Unfreeze it on the Safety page first.";
const roundUp = (account, amount, name) => {
  const plan = db.roundups;
  const goal = db.goals.find((item) => item.id === plan.goal);
  const spare = cents(Math.ceil(amount / plan.to) * plan.to - amount);
  if (!plan.on || !goal || !spare || account.balance < spare) return;
  account.balance = cents(account.balance - spare);
  goal.saved = cents(goal.saved + spare);
  plan.total = cents(plan.total + spare);
  plan.items.unshift({ date: today(), name, amount: spare });
  db.activity.unshift({ date: today(), name: "Round-up", kind: "Own transfer", account: account.id, amount: -spare });
};

const debited = [];
const debit = ({ from, amount, name, kind }) => {
  debited.push({ amount, name, kind });
  accountById(from).balance = cents(accountById(from).balance - amount);
  if (accountById(from).linked) return;
  db.activity.unshift({ date: today(), name, kind, account: from, amount: -amount });
  if (["Bill payment", "QR payment"].includes(kind)) roundUp(accountById(from), amount, name);
};
const credit = ({ to, amount, name, kind }) => {
  accountById(to).balance = cents(accountById(to).balance + amount);
  db.activity.unshift({ date: today(), name, kind, account: to, amount });
};
const recordRequest = (type, detail) => {
  const ref = makeRef("REQ");
  db.requests.unshift({ ref, date: today(), type, detail, status: "In review" });
  return ref;
};

const nameDialog = (box) => box.setAttribute("aria-label", $("h2", box).textContent);
const askDialog = (html) => {
  const box = document.createElement("dialog");
  box.innerHTML = html;
  nameDialog(box);
  document.body.append(box);
  box.addEventListener("close", () => box.remove());
  box.addEventListener("click", (event) => { if (event.target.closest("[data-close]")) box.close(); });
  box.showModal();
  return box;
};
const askCode = () => new Promise((resolve) => {
  const way = { sms: "by SMS to your mobile ending 123", email: "to your email", token: "from your soft token" }[db.settings.code];
  const box = askDialog(`<h2>Enter your one-time code</h2><p class="muted" style="margin-top:8px">The real service would send a 6-digit code ${way}. In this demo, any 6 digits work.</p><form novalidate autocomplete="off"><div class="field"><label for="otp">One-time code</label><input class="input code-input" id="otp" name="otp" inputmode="numeric" maxlength="6" autocomplete="off"><span class="error" data-error="otp" role="alert"></span></div><div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">Confirm</button></div></form>`);
  $("form", box).addEventListener("submit", async (event) => {
    event.preventDefault();
    if (showErrors(event.target, { otp: /^\d{6}$/.test($("#otp", box).value) ? "" : "Enter the 6 digits." })) return;
    if (!(await busy(event))) return;
    resolve(true);
    box.close();
  });
  box.addEventListener("close", () => resolve(false));
});
const askSure = (title, text, yes) => new Promise((resolve) => {
  const box = askDialog(`<h2>${title}</h2><p class="muted" style="margin-top:8px">${text}</p><div class="form-actions" style="margin-top:22px"><button class="btn" type="button" data-close>Go back</button><button class="btn btn-primary" type="button" data-yes>${yes}</button></div>`);
  $("[data-yes]", box).addEventListener("click", async (event) => { if (!(await busy(event.currentTarget))) return; resolve(true); box.close(); });
  box.addEventListener("close", () => resolve(false));
});

const askForm = ({ title, text = "", fields, yes, check, save }) => {
  const control = (field) => field.many ? `<div class="picks">${field.many.map((item) => `<label class="pick"><input type="checkbox" name="${field.name}" value="${esc(item)}"><span class="avatar">${esc(initials(item))}</span><div><p class="truncate">${esc(item)}</p></div></label>`).join("")}</div>` : field.options ? `<select class="input" id="d-${field.name}" name="${field.name}">${field.options.map(([value, name]) => `<option value="${esc(value)}" ${value === field.value ? "selected" : ""}>${esc(name)}</option>`).join("")}</select>` : `<input class="input" id="d-${field.name}" name="${field.name}" ${field.amount ? 'inputmode="decimal"' : 'maxlength="30"'} placeholder="${esc(field.placeholder || "")}" value="${esc(field.value || "")}">`;
  const box = askDialog(`<h2>${title}</h2>${text ? `<p class="muted" style="margin-top:8px">${text}</p>` : ""}<form novalidate autocomplete="off">${fields.map((field) => `<div class="field">${field.many ? `<span class="label">${field.label}</span>` : `<label for="d-${field.name}">${field.label}</label>`}${control(field)}<span class="error" data-error="${field.name}" role="alert"></span></div>`).join("")}<div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">${yes}</button></div></form>`);
  $("form", box).addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const values = Object.fromEntries(fields.map((field) => [field.name, field.many ? data.getAll(field.name) : field.amount ? toNumber(data.get(field.name)) : data.get(field.name).trim()]));
    const errors = Object.fromEntries(fields.filter((field) => field.amount && !(values[field.name] > 0)).map((field) => [field.name, "Enter an amount above zero."]));
    if (showErrors(event.target, { ...check?.(values), ...errors })) return;
    if (!(await busy(event))) return;
    save(values);
    store.save();
    box.close();
  });
};
const payerOptions = () => payers().map((account) => [account.id, account.name]);
const shortBy = (id, amount) => db.safety.frozen ? FROZEN : amount > accountById(id).balance ? `That’s more than the LKR ${plain(accountById(id).balance)} in ${accountById(id).name}.` : "";

const saveFile = (name, blob) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
const download = (name, rows) => {
  const safe = (cell) => { const text = String(cell); return `"${(/^[=+@-]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text).replace(/"/g, '""')}"`; };
  saveFile(name, new Blob([`\ufeff${rows.map((row) => row.map(safe).join(",")).join("\r\n")}`], { type: "text/csv" }));
};

const slipCard = ({ label, amount, from, rows = [] }) => {
  const account = accountById(from);
  return `<div class="slip-top mesh ${account?.mesh || ""}">${RIBBON}<p>${label}</p><p class="slip-amt">${money(amount || 0)}</p></div><dl class="slip-body facts">${factRows(rows)}</dl>`;
};
const factRows = (rows) => rows.filter(Boolean).map((row) => [row[0], row[1], row[2] || (row.length > 2 && !row[1] ? "\u00a0" : "")]).map(([name, value, small]) => `<div><dt>${name}</dt><dd>${typeof value === "number" ? money(value) : value ? esc(value) : '<span class="muted">Not chosen yet</span>'}${small ? `<small>${esc(small)}</small>` : ""}</dd></div>`).join("");

const pickAccounts = (name, chosen, accounts) => `<div class="picks">${accounts.map((account) => `<label class="pick"><input type="radio" name="${name}" value="${account.id}" ${chosen === account.id ? "checked" : ""}><span class="swatch mesh ${account.mesh}"></span><div><p class="truncate">${esc(account.name)}</p><p class="small muted">${money(account.balance)}</p></div></label>`).join("")}</div>`;

const pickItems = (name, chosen, items) => `<div class="picks">${items.map((item) => `<label class="pick"><input type="radio" name="${name}" value="${esc(item.id)}" ${chosen === item.id ? "checked" : ""}>${item.icon ? `<span class="avatar">${icon(item.icon, 19)}</span>` : ""}<div><p>${esc(item.name)}</p><p class="small muted">${item.text || ""}</p></div></label>`).join("")}</div>`;

const flow = (root, cfg) => {
  const call = (value, ...args) => typeof value === "function" ? value(...args) : value;
  const begin = () => Object.fromEntries(cfg.fields.filter((field) => field.name).map((field) => [field.name, call(field.value) ?? (field.type === "accounts" ? "salary" : field.type === "check" ? false : "")]));
  let values = begin();
  let step = 1;
  let result = null;
  const shown = () => cfg.fields.filter((field) => !field.show || field.show(values));
  const choices = (field) => call(field.options, values).map((item) => Array.isArray(item) ? item : [item, item]);
  const label = (field) => call(field.label, values);

  const control = (field) => {
    const value = values[field.name];
    const id = `x-${field.name}`;
    const error = `<span class="error" data-error="${field.name}" role="alert"></span>`;
    const hint = field.hint ? `<span class="hint">${call(field.hint, values)}</span>` : "";
    const optional = field.optional ? ' <span class="muted">(optional)</span>' : "";
    if (field.type === "html") return `<div class="full" data-live="${cfg.fields.indexOf(field)}">${field.html(values)}</div>`;
    if (field.type === "check") return `<div class="field full"><label class="check"><input type="checkbox" name="${field.name}" ${value ? "checked" : ""}>${label(field)}</label>${error}</div>`;
    if (field.type === "accounts") return `<div class="field full" role="radiogroup" aria-label="${label(field)}"><span class="label">${label(field)}</span>${pickAccounts(field.name, value, call(field.options, values) || (field.name === "from" ? payers() : spendable()))}${error}</div>`;
    if (field.type === "picks") return `<div class="field full" role="radiogroup" aria-label="${label(field)}"><span class="label">${label(field)}</span>${pickItems(field.name, value, call(field.options, values))}${error}</div>`;
    if (field.type === "segment") return `<div class="field full" role="radiogroup" aria-label="${label(field)}"><span class="label">${label(field)}</span><div class="segment">${choices(field).map(([key, text]) => `<label><input type="radio" name="${field.name}" value="${esc(key)}" ${String(value) === String(key) ? "checked" : ""}>${esc(text)}</label>`).join("")}</div>${hint}${error}</div>`;
    if (field.type === "amount") return `<div class="field full"><label for="${id}">${label(field)}</label><div class="amount"><span>LKR</span><input id="${id}" name="${field.name}" inputmode="decimal" placeholder="0.00" autocomplete="off" value="${esc(value)}"></div>${hint}${field.quick ? `<div class="quick">${field.quick.map((n) => `<button class="btn btn-small" type="button" data-fill="${field.name}" data-amount="${n}">${n.toLocaleString("en-LK")}</button>`).join("")}</div>` : ""}${error}</div>`;
    if (field.type === "select") return `<div class="field ${field.full ? "full" : ""}"><label for="${id}">${label(field)}${optional}</label><select class="input" id="${id}" name="${field.name}">${field.first === false ? "" : `<option value="">${field.first || "Choose one"}</option>`}${choices(field).map(([key, text]) => `<option value="${esc(key)}" ${String(value) === String(key) ? "selected" : ""}>${esc(text)}</option>`).join("")}</select>${hint}${error}</div>`;
    if (field.type === "textarea") return `<div class="field full"><label for="${id}">${label(field)}${optional}</label><textarea class="input" id="${id}" name="${field.name}" rows="5" maxlength="1000">${esc(value)}</textarea>${hint}${error}</div>`;
    return `<div class="field ${field.full ? "full" : ""}"><label for="${id}">${label(field)}${optional}</label><input class="input" id="${id}" name="${field.name}" type="${{ date: "date", password: "password", email: "email", month: "month" }[field.type] || "text"}" ${field.type === "digits" ? 'inputmode="numeric"' : ""} ${field.min ? `min="${call(field.min)}"` : ""} ${field.max ? `max="${call(field.max)}"` : ""} placeholder="${esc(field.placeholder || "")}" autocomplete="off" value="${esc(value)}">${hint}${error}</div>`;
  };

  const autoRows = () => shown().filter((field) => field.name && !["check", "password", "html"].includes(field.type) && values[field.name] !== "").map((field) => {
    const value = values[field.name];
    if (field.type === "accounts") { const account = (call(field.options, values) || db.accounts).find((item) => item.id === value); return [label(field), account.name, account.number]; }
    if (field.type === "picks") return [label(field), call(field.options, values).find((item) => item.id === value)?.name];
    if (field.type === "amount") return [label(field), toNumber(value)];
    if (field.type === "date") return [label(field), showDay(value)];
    if (field.type === "month") return [label(field), showMonth(value)];
    if (["select", "segment"].includes(field.type)) return [label(field), String((choices(field).find(([key]) => String(key) === String(value)) || [value, value])[1])];
    return [label(field), value];
  });
  const allRows = () => [...autoRows(), ...(cfg.rows?.(values) || [])];

  const validate = () => {
    const errors = {};
    shown().filter((field) => field.name).forEach((field) => {
      const value = values[field.name];
      const name = String(label(field)).replace(/^[A-Z](?![A-Z])/, (first) => first.toLowerCase());
      if (field.type === "check") { if (field.must && !value) errors[field.name] = field.must; return; }
      if (value === "") { if (!field.optional) errors[field.name] = field.missing || ["select", "segment", "accounts", "picks"].includes(field.type) ? "Choose one." : field.type === "date" ? "Choose a date." : `Enter ${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}.`.replace(/ (a|an) (your|the|last|first|new|current|total) /, " $2 "); return; }
      if (field.type === "digits" && !new RegExp(`^\\d{${field.least || 1},${field.most || 20}}$`).test(digits(value))) errors[field.name] = field.wrong || "Enter digits only.";
      if (field.type === "email" && !/^\S+@\S+\.\S+$/.test(value)) errors[field.name] = "Enter an email like name@example.com.";
      if (field.type === "date" && field.min && value < call(field.min)) errors[field.name] = `Choose ${showDay(call(field.min))} or later.`;
      if (field.type === "date" && field.max && value > call(field.max)) errors[field.name] = `Choose ${showDay(call(field.max))} or earlier.`;
      if (field.type === "amount") {
        const amount = toNumber(value);
        if (!(amount > 0)) errors[field.name] = "Enter an amount above zero.";
        else if (cfg.spends && field.name === "amount" && accountById(values.from) && amount > accountById(values.from).balance) errors[field.name] = `That’s more than the LKR ${plain(accountById(values.from).balance)} in ${accountById(values.from).name}.`;
      }
    });
    if (cfg.spends && db.safety.frozen) errors.amount = FROZEN;
    return { ...errors, ...Object.fromEntries(Object.entries(cfg.check?.(values) || {}).filter(([key, text]) => text && !errors[key])) };
  };

  const steps = () => cfg.review === false ? "" : `<ol class="steps">${["Details", "Review", "Done"].map((name, i) => `<li ${step === i + 1 ? 'aria-current="step"' : ""} class="${step > i + 1 ? "past" : ""}"><i>${i + 1}</i>${name}</li>`).join("")}</ol>`;
  const body = () => {
    if (step === 1) return `<form novalidate autocomplete="off"><div class="grid-2 flow-fields">${shown().map(control).join("")}</div><div class="form-actions"><button class="btn btn-primary" type="submit">${cfg.review === false ? call(cfg.action, values) : "Review"}</button>${cfg.extra ? `<button class="btn" type="button" data-extra>${cfg.extra.name}</button>` : ""}</div></form>`;
    if (step === 2) return `<h2 tabindex="-1">Check the details</h2><dl class="facts">${factRows(allRows())}</dl>${cfg.warn ? note(call(cfg.warn, values), true) : ""}<div class="form-actions"><button class="btn btn-primary" type="button" data-confirm-flow>${esc(call(cfg.action, values))}</button><button class="btn" type="button" data-back>Edit details</button></div>`;
    return `<div class="done"><span class="done-mark">${icon("check", 28)}</span><h2 tabindex="-1" style="font-size:24px">${esc(result.title)}</h2><p class="muted">${esc(result.text)}</p></div><dl class="facts">${factRows([...result.rows, ...(result.ref ? [["Reference", result.ref]] : [])])}</dl><div class="form-actions"><button class="btn btn-primary" type="button" data-again>${cfg.again || "Start another"}</button>${result.receipt ? '<button class="btn" type="button" data-receipt-now>View receipt</button>' : ""}<a class="btn" href="dashboard.html">Go to home</a></div>`;
  };
  const withSlip = () => cfg.slip && step < 3;
  const paint = (focus) => {
    root.innerHTML = `${cfg.intro ? `<p class="view-intro">${cfg.intro}</p>` : ""}<div class="${withSlip() ? "send" : "narrow"}"><section class="panel">${steps()}${body()}</section>${withSlip() ? `<aside class="slip" aria-label="Summary">${slipCard(cfg.slip(values))}</aside>` : ""}</div>`;
    if (focus) { window.scrollTo(0, 0); $("h2[tabindex]", root)?.focus({ preventScroll: true }); }
  };
  const refresh = () => {
    $$("[data-live]", root).forEach((node) => { node.innerHTML = cfg.fields[node.dataset.live].html(values); });
    if (withSlip()) $(".slip", root).innerHTML = slipCard(cfg.slip(values));
  };
  const finish = async (source) => {
    if (!(await (cfg.code ? askCode() : busy(source)))) return;
    const rows = allRows();
    debited.length = 0;
    result = { rows, ...cfg.submit(values) };
    const paid = debited.filter((item) => item.kind !== "Cash");
    const hidden = cfg.fields.filter((field) => field.name === "amount" || field.type === "segment").map(label);
    if (paid.length && result.ref) result.receipt = { ref: result.ref, date: today(), status: "Paid", amount: paid.reduce((sum, item) => sum + item.amount, 0), rows: [["Paid to", paid[0].name?.replace(/ payment$/, "")], ...rows.filter(([name, value]) => !hidden.includes(name) && value !== paid[0].name)] };
    store.save();
    step = 3;
    paint(true);
  };

  root.addEventListener("input", (event) => {
    const { name, value, type, checked, selectionStart, selectionEnd } = event.target;
    if (!(name in values)) return;
    values[name] = type === "checkbox" ? checked : value;
    setError($("form", root), name, "");
    const before = JSON.stringify(values);
    cfg.change?.(name, values);
    if (event.target.matches("select, [type=radio], [type=checkbox]") || before !== JSON.stringify(values)) {
      $(".flow-fields", root).innerHTML = shown().map(control).join("");
      const again = $$(`[name="${name}"]`, root);
      const field = type === "radio" ? again.find((input) => input.checked) : again[0];
      field?.focus({ preventScroll: true });
      if (Number.isInteger(selectionStart) && field?.setSelectionRange) field.setSelectionRange(selectionStart, selectionEnd);
    }
    refresh();
  });
  root.addEventListener("focusout", (event) => {
    if (!event.target.closest(".amount") || !(event.target.name in values) || !toNumber(event.target.value)) return;
    values[event.target.name] = event.target.value = plain(toNumber(event.target.value));
  });
  root.addEventListener("submit", (event) => {
    event.preventDefault();
    cfg.fields.filter((field) => ["text", "email", "textarea"].includes(field.type) && field.name).forEach((field) => { values[field.name] = String(values[field.name]).trim(); });
    if (showErrors(event.target, validate())) return;
    if (cfg.review === false) finish(event);
    else { step = 2; paint(true); }
  });
  root.addEventListener("click", (event) => {
    const fill = event.target.closest("[data-fill]");
    if (fill) { values[fill.dataset.fill] = plain(fill.dataset.amount); $(`[name="${fill.dataset.fill}"]`, root).value = values[fill.dataset.fill]; setError($("form", root), fill.dataset.fill, ""); refresh(); }
    if (event.target.closest("[data-extra]")) cfg.extra.run(values);
    if (event.target.closest("[data-receipt-now]")) showReceipt(result.receipt);
    if (event.target.closest("[data-back]")) { step = 1; paint(true); }
    if (event.target.closest("[data-confirm-flow]")) finish(event.target.closest("[data-confirm-flow]"));
    if (event.target.closest("[data-again]")) { values = begin(); step = 1; paint(true); }
  });
  paint();
};

const runViews = (views) => {
  const paint = () => {
    const ids = Object.keys(views);
    const id = views[location.hash.slice(1)] ? location.hash.slice(1) : ids[0];
    const view = views[id];
    main.innerHTML = `<div class="page-head"><h1>${view.name}</h1><div class="actions">${view.actions?.() || ""}</div></div><nav class="tabs" aria-label="${document.body.dataset.title}">${ids.filter((key) => !views[key].hidden).map((key) => `<a href="#${key}" ${key === id || view.parent === key ? 'aria-current="page"' : ""}>${views[key].tab || views[key].name}</a>`).join("")}</nav><div id="view"></div>`;
    showTab();
    view.render($("#view"));
    const bar = $(".tabs");
    const fade = () => { bar.classList.toggle("more-left", bar.scrollLeft > 4); bar.classList.toggle("more-right", bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4); };
    bar.addEventListener("scroll", fade, { passive: true });
    fade();
    setTitle(view.name);
  };
  window.addEventListener("hashchange", () => { paint(); window.scrollTo(0, 0); });
  paint();
  return paint;
};

const sections = (root, list) => {
  let current = Object.keys(list)[0];
  const paint = () => {
    root.innerHTML = `<div class="segment section-switch">${Object.entries(list).map(([id, [name]]) => `<button type="button" data-section="${id}" aria-pressed="${id === current}">${name}</button>`).join("")}</div><div></div>`;
    list[current][1](root.lastElementChild);
  };
  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-section]");
    if (button) { current = button.dataset.section; paint(); }
  });
  paint();
  return (id) => { current = id; paint(); };
};
