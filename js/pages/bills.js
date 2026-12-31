const COMPANIES = { Electricity: ["Ceylon Electricity Board", "Lanka Electricity Company (LECO)"], Water: ["National Water Supply and Drainage Board"], "Phone and internet": ["SLT-Mobitel", "Dialog Axiata", "Hutch"], Television: ["Dialog Television", "PEO TV"], Insurance: ["Sri Lanka Insurance", "Ceylinco Life", "AIA Insurance", "Union Assurance"], Education: ["University fees", "School fees", "Exam fees"] };
const GOVERNMENT = [["income", "Tax", "Inland Revenue Department", "Income tax", "Taxpayer number (TIN)", true], ["vat", "Tax", "Inland Revenue Department", "VAT", "Taxpayer number (TIN)", true], ["stamp", "Tax", "Inland Revenue Department", "Stamp duty", "Document number"], ["customs", "Tax", "Sri Lanka Customs", "Customs duty", "Declaration number"], ["traffic", "Police and courts", "Sri Lanka Police", "Traffic fine", "Fine sheet number"], ["clearance", "Police and courts", "Sri Lanka Police", "Police clearance certificate", "Application number"], ["court", "Police and courts", "Courts", "Court fine", "Case number"], ["passport", "Travel and vehicles", "Department of Immigration and Emigration", "Passport fee", "Application number"], ["visa", "Travel and vehicles", "Department of Immigration and Emigration", "Visa extension", "Passport number"], ["licence", "Travel and vehicles", "Department of Motor Traffic", "Driving licence", "Licence number"], ["transfer", "Travel and vehicles", "Department of Motor Traffic", "Vehicle ownership transfer", "Vehicle number"], ["revenue", "Travel and vehicles", "Provincial Motor Traffic Department", "Vehicle revenue licence", "Vehicle number"], ["rates", "Home and land", "Local council", "Property rates", "Assessment number"], ["trade", "Home and land", "Local council", "Trade licence", "Business number"], ["land", "Home and land", "Land Registry", "Land document copy", "Document number"], ["nic", "Personal documents", "Department for Registration of Persons", "National identity card", "Application number"], ["birth", "Personal documents", "Registrar General’s Department", "Birth certificate copy", "Certificate number"], ["marriage", "Personal documents", "Registrar General’s Department", "Marriage certificate copy", "Certificate number"], ["exam", "Education and work", "Department of Examinations", "Exam results certificate", "Index number"], ["epf", "Education and work", "Employees’ Provident Fund", "EPF contribution", "Employer number", true], ["company", "Education and work", "Department of the Registrar of Companies", "Company filing fee", "Company number"]].map(([id, group, org, name, number, period]) => ({ id, group, org, name, number, period }));
const CAUSES = [{ id: "temple", name: "Village temple fund", text: "Buddhist temple", icon: "heart" }, { id: "kovil", name: "Kovil festival fund", text: "Hindu temple", icon: "heart" }, { id: "mosque", name: "Neighbourhood mosque", text: "Mosque", icon: "heart" }, { id: "church", name: "Parish church fund", text: "Church", icon: "heart" }, { id: "hospital", name: "Children’s ward fund", text: "Hospital care", icon: "heart" }, { id: "flood", name: "Flood relief fund", text: "Emergency help", icon: "heart" }, { id: "school", name: "School books fund", text: "Education", icon: "heart" }, { id: "animals", name: "Street animal shelter", text: "Animal care", icon: "heart" }];
const billerById = (id) => db.billers.find((item) => item.id === id);
const companyOptions = (category) => COMPANIES[category] || [];
const recordPayment = ({ from, amount, name, group }) => {
  const ref = makeRef("PAY");
  debit({ from, amount, name, kind: "Bill payment" });
  db.payments.unshift({ ref, date: today(), name, group, from, amount, status: "Paid" });
  return ref;
};
const lessLeft = (v) => ["Left after this", accountById(v.from).balance - toNumber(v.amount)];
const askedBiller = billerById(new URLSearchParams(location.search).get("biller"));

const editBiller = (biller, done) => {
  const v = biller || { nick: "", category: "Electricity", company: "", number: "" };
  const list = (items, chosen) => items.map((item) => `<option ${item === chosen ? "selected" : ""}>${esc(item)}</option>`).join("");
  const box = askDialog(`<h2>${biller ? "Edit biller" : "Add a biller"}</h2><form novalidate autocomplete="off"> <div class="field"><label for="b-cat">Type of bill</label><select class="input" id="b-cat" name="category">${list(Object.keys(COMPANIES), v.category)}</select></div> <div class="field"><label for="b-com">Company</label><select class="input" id="b-com" name="company">${list(companyOptions(v.category), v.company)}</select></div> <div class="field"><label for="b-num">Account number on the bill</label><input class="input" id="b-num" name="number" value="${esc(v.number)}"><span class="error" data-error="number" role="alert"></span></div> <div class="field"><label for="b-nick">Name it</label><input class="input" id="b-nick" name="nick" placeholder="For example, Mum’s electricity" value="${esc(v.nick)}"><span class="error" data-error="nick" role="alert"></span></div> <div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">${biller ? "Save changes" : "Add biller"}</button></div></form>`);
  box.addEventListener("change", (event) => { if (event.target.name === "category") $("#b-com", box).innerHTML = list(companyOptions(event.target.value)); });
  box.addEventListener("submit", async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    if (showErrors(event.target, { number: values.number.trim().length > 3 ? "" : "Enter the number printed on the bill.", nick: values.nick.trim() ? "" : "Enter a name." })) return;
    if (!(await busy(event))) return;
    if (biller) Object.assign(biller, values);
    else db.billers.push({ id: `b${Date.now()}`, due: 0, dueDate: "", ...values });
    store.save();
    box.close();
    toast(biller ? "Changes saved" : "Biller added");
    done();
  });
};

const paged = runViews({
  pay: {
    name: "Pay a bill",
    render: (root) => flow(root, {
      spends: true, code: true, again: "Pay another bill",
      action: (v) => `Pay LKR ${plain(toNumber(v.amount))}`,
      warn: "Bill payments can’t be reversed. Check the account number first.",
      fields: [{ name: "who", label: "Bill", type: "segment", value: "saved", options: [["saved", "Saved biller"], ["new", "One-off bill"]] }, { name: "biller", label: "Biller", type: "select", full: true, value: askedBiller?.id || "", options: () => db.billers.map((item) => [item.id, `${item.nick}, ${item.company}`]), show: (v) => v.who === "saved" }, { type: "html", show: (v) => v.who === "saved" && v.biller, html: (v) => { const item = billerById(v.biller); return note(item.due ? `LKR ${plain(item.due)} is due ${showDay(item.dueDate)}.` : "Nothing is due right now. You can still pay ahead."); } }, { name: "category", label: "Type of bill", type: "select", options: Object.keys(COMPANIES), show: (v) => v.who === "new" }, { name: "company", label: "Company", type: "select", options: (v) => companyOptions(v.category), show: (v) => v.who === "new" }, { name: "number", label: "Account number on the bill", type: "text", full: true, show: (v) => v.who === "new" }, { name: "amount", label: "Amount", type: "amount", value: () => askedBiller?.due ? plain(askedBiller.due) : "" }, { name: "from", label: "Pay from", type: "accounts", value: "house" }, { name: "note", label: "Your own reference", type: "text", full: true, optional: true }, { name: "keep", label: "Save this biller for next time", type: "check", show: (v) => v.who === "new" }],
      change: (name, v) => {
        if (name === "biller") v.amount = billerById(v.biller)?.due ? plain(billerById(v.biller).due) : "";
        if (name === "category") v.company = companyOptions(v.category).length === 1 ? companyOptions(v.category)[0] : "";
      },
      check: (v) => ({ amount: overBillLimit(toNumber(v.amount)) }),
      slip: (v) => { const item = v.who === "saved" ? billerById(v.biller) : v.company && { nick: v.company, number: v.number }; return { label: "You’re paying", amount: toNumber(v.amount), from: v.from, rows: [["To", item?.nick, item?.number], ["From", accountById(v.from).name], lessLeft(v)] }; },
      submit: (v) => {
        const item = v.who === "saved" ? billerById(v.biller) : null;
        const amount = toNumber(v.amount);
        const ref = recordPayment({ from: v.from, amount, name: item ? item.nick : v.company, group: "Bill" });
        if (item) item.due = Math.max(0, cents(item.due - amount));
        if (!item && v.keep) db.billers.push({ id: `b${Date.now()}`, nick: v.company, category: v.category, company: v.company, number: v.number, due: 0, dueDate: "" });
        return { title: "Bill paid", text: "This was a demo payment. No real money moved.", ref };
      }
    })
  },
  bulk: {
    name: "Pay several bills",
    render: (root) => {
      const state = { from: "house", chosen: new Set(db.billers.filter((item) => item.due).map((item) => item.id)) };
      const total = () => db.billers.filter((item) => state.chosen.has(item.id)).reduce((sum, item) => sum + item.due, 0);
      const paint = () => {
        const due = db.billers.filter((item) => item.due);
        if (!due.length) { root.innerHTML = `<section class="panel narrow">${emptyState("You’re all caught up", 'No saved bills are due. You can still <a class="link" href="#pay">pay one ahead</a>.')}</section>`; return; }
        const problem = db.safety.frozen ? FROZEN : total() > accountById(state.from).balance ? "There isn’t enough in this account." : overBillLimit(total());
        root.innerHTML = `<div class="split"><section class="panel"><h2 style="margin-bottom:8px">Bills due</h2>${due.map((item) => `<label class="list-row toggle-row"><input type="checkbox" name="bill" value="${item.id}" ${state.chosen.has(item.id) ? "checked" : ""}><div style="flex:1"><p>${esc(item.nick)}</p><p class="small muted">${esc(item.company)}, due ${showDay(item.dueDate)}</p></div><span>${money(item.due)}</span></label>`).join("")}<div style="margin-top:22px" role="radiogroup" aria-label="Pay from"><h3 style="margin-bottom:10px">Pay from</h3>${pickAccounts("from", state.from, payers())}</div></section> <aside class="slip">${slipCard({ label: `${state.chosen.size} ${state.chosen.size === 1 ? "bill" : "bills"} in one go`, amount: total(), from: state.from, rows: [["From", accountById(state.from).name], ["Left after this", accountById(state.from).balance - total()]] })}<div style="padding:0 22px 22px"><p class="error">${problem}</p><button class="btn btn-primary btn-wide" type="button" data-payall ${state.chosen.size && !problem ? "" : "disabled"} style="margin-top:8px">Pay LKR ${plain(total())}</button></div></aside></div>`;
      };
      root.addEventListener("change", (event) => {
        if (event.target.name === "bill") state.chosen[event.target.checked ? "add" : "delete"](event.target.value);
        if (event.target.name === "from") state.from = event.target.value;
        const { name, value } = event.target;
        paint();
        $(`[name="${name}"][value="${value}"]`, root)?.focus();
      });
      root.addEventListener("click", async (event) => {
        if (!event.target.closest("[data-payall]") || !(await askCode())) return;
        const paid = db.billers.filter((item) => state.chosen.has(item.id));
        paid.forEach((item) => { recordPayment({ from: state.from, amount: item.due, name: item.nick, group: "Bill" }); item.due = 0; });
        state.chosen.clear();
        store.save();
        paint();
        toast(`${paid.length} ${paid.length === 1 ? "bill" : "bills"} paid`);
      });
      paint();
    }
  },
  reload: { name: "Mobile reload", render: (root) => flow(root, { spends: true, code: true, again: "Reload another number", action: (v) => `Reload LKR ${plain(toNumber(v.amount))}`, fields: [{ name: "network", label: "Network", type: "segment", value: "Dialog", options: ["Dialog", "SLT-Mobitel", "Hutch"] }, { name: "number", label: "Mobile number", type: "digits", full: true, least: 10, most: 10, wrong: "Enter 10 digits, starting with 0.", placeholder: "0770000123" }, { name: "amount", label: "Amount", type: "amount", quick: [100, 500, 1000, 2000] }, { name: "from", label: "Pay from", type: "accounts", value: "house" }], check: (v) => ({ number: /^0/.test(digits(v.number)) ? "" : "Start the number with 0.", amount: overBillLimit(toNumber(v.amount)) }), slip: (v) => ({ label: `${v.network} reload`, amount: toNumber(v.amount), from: v.from, rows: [["Number", v.number], ["From", accountById(v.from).name], lessLeft(v)] }), submit: (v) => ({ title: "Reload sent", text: "This was a demo reload. No real credit was added.", ref: recordPayment({ from: v.from, amount: toNumber(v.amount), name: `${v.network} reload ${v.number}`, group: "Reload" }) }) }) },
  billers: {
    name: "Saved billers",
    actions: () => `<button class="btn btn-primary" type="button" data-new-biller>${icon("plus", 18)}Add a biller</button>`,
    render: (root) => {
      root.innerHTML = `<section class="panel">${db.billers.length ? db.billers.map((item) => `<div class="list-row" style="flex-wrap:wrap"><span class="avatar">${icon("bill", 18)}</span><div style="flex:1 1 200px"><p>${esc(item.nick)}</p><p class="small muted">${esc(item.company)}<br>${esc(item.number)}</p></div><div class="actions" style="width:auto"><a class="btn btn-small" href="bills.html?biller=${encodeURIComponent(item.id)}#pay">Pay</a><button class="btn btn-small" type="button" data-edit-biller="${item.id}" aria-label="Edit ${esc(item.nick)}">Edit</button><button class="btn btn-small" type="button" data-drop-biller="${item.id}" aria-label="Delete ${esc(item.nick)}">Delete</button></div></div>`).join("") : emptyState("No saved billers", "Add one to pay it faster next time.")}</section>`;
      const again = () => paged();
      $("[data-new-biller]").addEventListener("click", () => editBiller(null, again));
      root.addEventListener("click", async (event) => {
        const edit = event.target.closest("[data-edit-biller]");
        const drop = event.target.closest("[data-drop-biller]");
        if (edit) editBiller(billerById(edit.dataset.editBiller), again);
        if (!drop) return;
        const item = billerById(drop.dataset.dropBiller);
        if (!(await askSure(`Delete ${esc(item.nick)}?`, "Past payments stay in your history.", "Delete"))) return;
        db.billers = db.billers.filter((other) => other !== item);
        store.save();
        again();
        toast("Biller deleted");
      });
    }
  },
  government: {
    name: "Government payments",
    render: (root) => {
      const askedService = GOVERNMENT.find((item) => item.id === new URLSearchParams(location.search).get("service"));
      const find = { query: "", group: "" };
      const showList = () => {
        root.innerHTML = `<div class="stackup"><section class="panel"><form class="grid-2" style="margin-bottom:8px"><div class="field"><label for="v-query">Search</label><input class="input" type="search" id="v-query" name="query" placeholder="Try “passport” or “fine”" value="${esc(find.query)}"></div><div class="field"><label for="v-group">Type</label><select class="input" id="v-group" name="group"><option value="">All types</option>${[...new Set(GOVERNMENT.map((item) => item.group))].map((group) => `<option value="${group}" ${group === find.group ? "selected" : ""}>${group}</option>`).join("")}</select></div></form><div id="services"></div></section>${note("A sample list for the design. The real GovPay service covers more organisations.")}</div>`;
        const paint = () => {
          const words = find.query.toLowerCase().split(/\s+/).filter(Boolean);
          const found = GOVERNMENT.filter((item) => (!find.group || item.group === find.group) && words.every((word) => `${inEveryLanguage(item.name)} ${inEveryLanguage(item.org)} ${inEveryLanguage(item.group)}`.includes(word)));
          $("#services", root).innerHTML = found.map((item) => `<div class="list-row"><div><p>${item.name}</p><p class="small muted">${item.org}</p></div><button class="btn btn-small" type="button" data-service="${item.id}" aria-label="Pay ${item.name}">Pay</button></div>`).join("") || emptyState("No payment matches that", "Try a shorter word or choose all types.");
        };
        $("form", root).addEventListener("input", (event) => { find[event.target.name] = event.target.value; paint(); });
        $("form", root).addEventListener("submit", (event) => event.preventDefault());
        paint();
      };
      const showPay = (item) => {
        root.innerHTML = `<button class="btn btn-small" type="button" data-all-services style="margin-bottom:16px">All government payments</button><div></div>`;
        flow(root.lastElementChild, { spends: true, code: true, again: "Pay again", action: (v) => `Pay LKR ${plain(toNumber(v.amount))}`, warn: "Government payments can’t be reversed here. Refunds go through the department.", fields: [{ type: "html", html: () => `<h2>${item.name}</h2><p class="muted">Paid to: ${item.org}</p>` }, { name: "number", label: item.number, type: "text" }, { name: "period", label: "Tax period", type: "month", show: () => Boolean(item.period) }, { name: "payer", label: "Payer’s name", type: "text", value: db.user.name }, { name: "amount", label: "Amount", type: "amount" }, { name: "from", label: "Pay from", type: "accounts" }], check: (v) => ({ amount: overBillLimit(toNumber(v.amount)) }), slip: (v) => ({ label: "You’re paying", amount: toNumber(v.amount), from: v.from, rows: [["For", item.name, item.org], ["From", accountById(v.from).name], lessLeft(v)] }), submit: (v) => ({ title: "Payment made", text: "This was a demo payment. Nothing was sent to the department.", ref: recordPayment({ from: v.from, amount: toNumber(v.amount), name: item.name, group: "Government" }) }) });
      };
      root.addEventListener("click", (event) => {
        const button = event.target.closest("[data-service]");
        if (button) { showPay(GOVERNMENT.find((item) => item.id === button.dataset.service)); window.scrollTo(0, 0); $("input", root)?.focus({ preventScroll: true }); }
        if (event.target.closest("[data-all-services]")) showList();
      });
      if (askedService) showPay(askedService);
      else showList();
    }
  },
  etf: {
    name: "ETF payments",
    render: (root) => {
      let draft = null;
      const pay = (type) => (node) => {
        const contribution = type === "Contribution";
        const start = draft;
        draft = null;
        flow(node, {
          intro: contribution ? "Employers pay 3% of each employee’s monthly earnings to the Employees’ Trust Fund." : "Pay the surcharge shown on your late payment notice.",
          spends: true, code: true, again: "Make another payment",
          action: (v) => `Pay LKR ${plain(toNumber(v.amount))}`,
          extra: contribution && { name: "Save as draft", run: (v) => { db.etf.drafts.unshift({ id: `e${Date.now()}`, month: v.month, staff: v.staff, earnings: v.earnings }); store.save(); toast("Draft saved"); show("drafts"); } },
          fields: [{ name: "month", label: "For the month", type: "month", value: start?.month || isoDay(daysFromNow(-new Date().getDate())).slice(0, 7) }, { name: "staff", label: "Number of employees", type: "digits", value: start?.staff || "", show: () => contribution }, { name: "notice", label: "Notice number", type: "text", show: () => !contribution }, { name: "earnings", label: "Total earnings", type: "amount", value: start?.earnings || "", show: () => contribution }, { name: "amount", label: contribution ? "ETF to pay (3%)" : "Surcharge", type: "amount", value: toNumber(start?.earnings) ? plain(toNumber(start.earnings) * 0.03) : "" }, { name: "from", label: "Pay from", type: "accounts" }],
          change: (name, v) => { if (name === "earnings") v.amount = toNumber(v.earnings) ? plain(toNumber(v.earnings) * 0.03) : ""; },
          check: (v) => ({ amount: overBillLimit(toNumber(v.amount)) }),
          slip: (v) => ({ label: `ETF ${type.toLowerCase()}`, amount: toNumber(v.amount), from: v.from, rows: [["Employer", db.etf.employer.name, db.etf.employer.number], ["Month", v.month && showMonth(v.month)], lessLeft(v)] }),
          submit: (v) => {
            const ref = recordPayment({ from: v.from, amount: toNumber(v.amount), name: `ETF ${type.toLowerCase()}`, group: "ETF" });
            if (start) db.etf.drafts = db.etf.drafts.filter((item) => item.id !== start.id);
            db.etf.history.unshift({ ref, month: v.month, type, staff: Number(v.staff) || 0, amount: toNumber(v.amount), status: "Paid" });
            return { title: "ETF payment made", text: "This was a demo payment. Nothing was sent to the ETF Board.", ref };
          }
        });
      };
      const show = sections(root, { pay: ["Contribution", pay("Contribution")], surcharge: ["Surcharge", pay("Surcharge")], drafts: ["Drafts", (node) => { node.innerHTML = `<section class="panel">${table(["Month", "Employees", "Actions", "Earnings#"], db.etf.drafts.map((item) => [item.month ? showMonth(item.month) : "No month yet", item.staff || "Not entered", `<div class="actions"><button class="btn btn-small" type="button" data-use="${item.id}">Continue</button><button class="btn btn-small" type="button" data-bin="${item.id}">Delete</button></div>`, money(toNumber(item.earnings))]), ["No drafts", "Save a contribution as a draft to finish it later."])}</section>`; }], history: ["History", (node) => { node.innerHTML = `<section class="panel">${table(["Type", "Month", "Employees", "Reference", "Status", "Amount#"], db.etf.history.map((item) => [item.type, showMonth(item.month), item.staff || "Not needed", item.ref, chip(item.status), money(item.amount)]))}</section>`; }], employer: ["Employer details", (node) => flow(node, { review: false, action: "Save details", again: "Edit again", fields: [{ name: "name", label: "Business name", type: "text", value: db.etf.employer.name }, { name: "number", label: "ETF employer number", type: "text", value: db.etf.employer.number }], submit: (v) => { db.etf.employer = { name: v.name, number: v.number }; return { title: "Details saved", text: "New ETF payments will use these details." }; } })] });
      root.addEventListener("click", (event) => {
        const use = event.target.closest("[data-use]");
        const bin = event.target.closest("[data-bin]");
        if (!use && !bin) return;
        const id = (use || bin).dataset[use ? "use" : "bin"];
        if (use) draft = db.etf.drafts.find((item) => item.id === id);
        else db.etf.drafts = db.etf.drafts.filter((item) => item.id !== id);
        store.save();
        show(use ? "pay" : "drafts");
      });
    }
  },
  giving: {
    name: "Giving",
    render: (root) => flow(root, {
      intro: "Give once or every month. These causes are made up for the design.",
      spends: true, code: true, again: "Give again", action: (v) => `Give LKR ${plain(toNumber(v.amount))}`,
      fields: [{ name: "cause", label: "Give to", type: "picks", options: CAUSES }, { name: "often", label: "How often", type: "segment", value: "Once", options: ["Once", "Every month"] }, { name: "amount", label: "Amount", type: "amount", quick: [500, 1000, 2500, 5000] }, { name: "from", label: "Give from", type: "accounts" }, { name: "quiet", label: "Don’t share my name with them", type: "check" }],
      rows: (v) => [["Your name", v.quiet ? "Hidden" : "Shared"]],
      slip: (v) => ({ label: "You’re giving", amount: toNumber(v.amount), from: v.from, rows: [["To", CAUSES.find((cause) => cause.id === v.cause)?.name], ["How often", v.often], lessLeft(v)] }),
      submit: (v) => {
        const { name } = CAUSES.find((cause) => cause.id === v.cause);
        const amount = toNumber(v.amount);
        const ref = makeRef("PAY");
        debit({ from: v.from, amount, name, kind: "Donation" });
        db.payments.unshift({ ref, date: today(), name, group: "Giving", from: v.from, amount, status: "Paid" });
        if (v.often === "Every month") db.standing.push({ id: `s${Date.now()}`, name, number: "Donation", bank: "Giving", from: v.from, amount, every: "Monthly", next: isoDay(daysFromNow(30)), status: "Active" });
        return { title: "Thank you for giving", text: v.often === "Every month" ? "You can stop it any time under Standing orders. This was a demo, so no real money moved." : "This was a demo donation. No real money moved.", ref };
      }
    })
  },
  history: {
    name: "Payment history",
    render: (root) => {
      const seen = { query: "", group: "" };
      const paint = () => { $("#rows", root).innerHTML = table(["Paid to", "Type", "Date", "Reference", "From", "Receipt", "Amount#"], db.payments.filter((item) => `${item.name} ${item.ref}`.toLowerCase().includes(seen.query.toLowerCase()) && (!seen.group || item.group === seen.group)).map((item) => [esc(item.name), item.group, showDay(item.date), item.ref, esc(accountById(item.from).name), receiptButton(item), money(item.amount)]), ["No payments match", "Try another search or type."]); };
      root.innerHTML = `<section class="panel"><form class="grid-2" style="margin-bottom:18px"><div class="field"><label for="p-q">Search</label><input class="input" type="search" id="p-q" name="query" placeholder="Name or reference"></div><div class="field"><label for="p-g">Type</label><select class="input" id="p-g" name="group"><option value="">All</option>${["Bill", "Reload", "Government", "ETF", "Giving"].map((name) => `<option>${name}</option>`).join("")}</select></div></form><div id="rows"></div></section>`;
      root.addEventListener("input", (event) => { seen[event.target.name] = event.target.value; paint(); });
      root.addEventListener("submit", (event) => event.preventDefault());
      paint();
    }
  }
});
