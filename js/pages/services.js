const HOLIDAYS = { "2027-01-15": "Tamil Thai Pongal Day", "2027-01-22": "Duruthu Poya", "2027-02-04": "Independence Day", "2027-02-20": "Navam Poya", "2027-03-06": "Mahasivarathri Day", "2027-03-10": "Eid-ul-Fitr", "2027-03-22": "Medin Poya", "2027-03-26": "Good Friday", "2027-04-13": "Day before New Year", "2027-04-14": "Sinhala and Tamil New Year", "2027-04-20": "Bak Poya", "2027-05-01": "May Day", "2027-05-17": "Eid-ul-Adha", "2027-05-19": "Vesak Poya", "2027-05-20": "Day after Vesak", "2027-06-18": "Poson Poya", "2027-07-18": "Esala Poya", "2027-08-15": "Milad-un-Nabi", "2027-08-16": "Nikini Poya", "2027-09-15": "Binara Poya", "2027-10-15": "Vap Poya", "2027-10-28": "Deepavali", "2027-11-13": "Ill Poya", "2027-12-13": "Unduvap Poya", "2027-12-25": "Christmas Day" };
const SAVING = [["Savings account", "Any balance", 3], ["Children’s savings", "Any balance", 4.5], ["Fixed deposit", "3 months", 7.25], ["Fixed deposit", "6 months", 7.5], ["Fixed deposit", "12 months", 8], ["Fixed deposit", "24 months", 8.5], ["Fixed deposit", "60 months", 9]];
const BRANCHES = [["Colombo", 6.93, 79.86, "Branch and ATM"], ["Negombo", 7.21, 79.84, "Branch and ATM"], ["Kalutara", 6.58, 79.97, "ATM"], ["Galle", 6.05, 80.22, "Branch and ATM"], ["Matara", 5.95, 80.54, "Branch and ATM"], ["Hambantota", 6.13, 81.12, "ATM"], ["Ratnapura", 6.68, 80.4, "Branch and ATM"], ["Kandy", 7.29, 80.63, "Branch and ATM"], ["Nuwara Eliya", 6.95, 80.79, "Branch and ATM"], ["Badulla", 6.99, 81.06, "Branch and ATM"], ["Kurunegala", 7.49, 80.36, "Branch and ATM"], ["Dambulla", 7.86, 80.65, "ATM"], ["Anuradhapura", 8.31, 80.4, "Branch and ATM"], ["Vavuniya", 8.75, 80.5, "Branch and ATM"], ["Jaffna", 9.66, 80.02, "Branch and ATM"], ["Trincomalee", 8.57, 81.22, "Branch and ATM"], ["Batticaloa", 7.72, 81.69, "Branch and ATM"], ["Ampara", 7.29, 81.67, "ATM"]].map(([town, lat, lon, kind]) => ({ town, lat, lon, kind })).sort((a, b) => a.town.localeCompare(b.town));
const COAST = [[9.82, 80.23], [9.5, 80.52], [9.27, 80.84], [8.98, 80.95], [8.6, 81.24], [8.3, 81.4], [7.95, 81.56], [7.72, 81.72], [7.3, 81.87], [6.85, 81.85], [6.5, 81.72], [6.2, 81.35], [6.08, 81.08], [5.98, 80.8], [5.9, 80.58], [5.95, 80.35], [6.05, 80.16], [6.4, 79.98], [6.9, 79.83], [7.3, 79.8], [7.65, 79.76], [8.05, 79.7], [8.3, 79.74], [8.35, 79.9], [8.65, 79.9], [8.95, 79.88], [9.1, 80.02], [9.4, 80.05], [9.52, 80.1], [9.62, 79.88], [9.8, 79.98]];
const FAQ = [["How do I send money to another bank?", "Go to Transfers, then Send money. Choose Instant to use CEFTS, or Not urgent to use SLIPS."], ["What if I send money to the wrong account?", "Transfers can’t be reversed. Call us straight away. Getting the money back depends on the other person agreeing."], ["I’ve lost my card. What now?", "Go to Cards, then Lost or stolen card. If you might find it, freeze it instead."], ["Can I get cash without my card?", "Yes. Go to QR and cash, then Cash without a card, to get a one-time code for the cash machine."], ["How do I pay a traffic fine?", "Go to Bills and government, then Government payments, and search for “fine”."], ["Will my payment go out on a Poya day?", "Poya days are bank holidays, so payments that need bank processing may wait for the next working day. Check the bank calendar."], ["How do I change my mobile number?", "Visit your branch with your NIC. Codes go to this number, so it can’t be changed online."]];

runViews({
  cheques: {
    name: "Cheques",
    render: (root) => {
      const show = sections(root, {
        list: ["Your cheques", (node) => { node.innerHTML = `<section class="panel">${table(["Cheque", "Paid to", "Date", "Status", "Amount#"], db.cheques.map((item) => [item.number, esc(item.payee), item.date ? showDay(item.date) : "Not used", chip(item.status), item.amount ? money(item.amount) : "None"]))}</section>`; }],
        book: ["Order a cheque book", (node) => flow(node, { action: "Order cheque book", again: "Order another", fields: [{ name: "account", label: "Account", type: "accounts", options: payers }, { name: "leaves", label: "Number of cheques", type: "segment", value: 25, options: [10, 25, 50] }, { name: "way", label: "How would you like to get it?", type: "segment", value: "Collect at branch", options: ["Collect at branch", "Registered post"] }], submit: (v) => ({ title: "Cheque book ordered", text: "You can follow it under Your requests.", ref: recordRequest("Cheque book", `${v.leaves} cheques, ${v.way.toLowerCase()}`) }) })],
        stop: ["Stop a cheque", (node) => flow(node, {
          code: true, action: "Stop this cheque", again: "Stop another", warn: "A stopped cheque can’t be used again. Cheques that have cleared can’t be stopped.",
          fields: [{ name: "number", label: "Cheque number", type: "digits", least: 6, most: 6, wrong: "Enter the 6 digits on the cheque.", placeholder: "000116" }, { name: "why", label: "Why are you stopping it?", type: "select", options: ["Lost", "Stolen", "Wrong details", "Payment no longer needed"] }],
          check: (v) => { const item = db.cheques.find((cheque) => cheque.number === digits(v.number)); return { number: item?.status === "Cleared" ? "This cheque has already cleared." : item?.status === "Stopped" ? "This cheque is already stopped." : "" }; },
          submit: (v) => {
            const item = db.cheques.find((cheque) => cheque.number === digits(v.number));
            if (item) item.status = "Stopped";
            else db.cheques.push({ number: digits(v.number), date: "", payee: "Not recorded", amount: 0, status: "Stopped" });
            return { title: "Cheque stopped", text: "This was a demo. Nothing was sent to the bank.", ref: makeRef("CHQ") };
          }
        })]
      });
      return show;
    }
  },
  budget: {
    name: "Budget",
    render: (root) => {
      const NAMES = { "Bill payment": "Bills and reloads", Transfer: "Transfers", "Card payment": "Card payments", Cash: "Cash", "Standing order": "Standing orders" };
      const spent = (kind) => -db.activity.filter((item) => item.kind === kind && item.amount < 0 && item.date > isoDay(daysFromNow(-30))).reduce((sum, item) => sum + item.amount, 0);
      const paint = () => {
        const unused = Object.keys(NAMES).filter((kind) => !db.budgets.some((item) => item.name === kind));
        const total = db.budgets.reduce((sum, item) => sum + item.limit, 0);
        const used = db.budgets.reduce((sum, item) => sum + spent(item.name), 0);
        root.innerHTML = `<div class="split"><section class="panel"><h2>Last 30 days</h2>${db.budgets.map((item) => { const out = spent(item.name); const over = out > item.limit; return `<div class="budget-row"><div class="row-between"><strong>${NAMES[item.name]}</strong><div class="actions" style="width:auto"><button class="btn btn-small" type="button" data-limit="${item.name}">Change</button><button class="btn btn-small" type="button" data-drop="${item.name}" aria-label="Remove ${NAMES[item.name]} budget">Remove</button></div></div>${meter(pct(out, item.limit), `${pct(out, item.limit)}% used`)}<p class="small ${over ? "error" : "muted"}">${money(out)} of ${money(item.limit)}. ${over ? `Over by ${money(out - item.limit)}` : `${money(item.limit - out)} left`}</p></div>`; }).join("") || emptyState("No budgets yet", "Add one to see how your spending compares.")}</section> <aside class="stackup"><section class="panel"><p class="muted">Left across all budgets</p><p class="balance" style="font-size:28px">${money(Math.max(0, total - used))}</p><p class="small muted">${money(used)} spent of ${money(total)}</p></section>${unused.length ? `<section class="panel"><h2 style="margin-bottom:12px">Add a budget</h2><div class="quick">${unused.map((kind) => `<button class="btn btn-small" type="button" data-limit="${kind}">${NAMES[kind]}</button>`).join("")}</div></section>` : ""}</aside></div>`;
      };
      root.addEventListener("click", (event) => {
        const limit = event.target.closest("[data-limit]");
        const drop = event.target.closest("[data-drop]");
        if (drop) { db.budgets = db.budgets.filter((item) => item.name !== drop.dataset.drop); store.save(); paint(); toast("Budget removed"); }
        if (!limit) return;
        const item = db.budgets.find((budget) => budget.name === limit.dataset.limit);
        const box = askDialog(`<h2>${NAMES[limit.dataset.limit]} budget</h2><form novalidate autocomplete="off"><div class="field"><label for="b-limit">Limit for 30 days, in LKR</label><input class="input" id="b-limit" name="limit" inputmode="decimal" value="${item ? plain(item.limit) : ""}"><span class="error" data-error="limit" role="alert"></span></div><div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">Save budget</button></div></form>`);
        box.addEventListener("submit", async (submitted) => {
          submitted.preventDefault();
          const value = toNumber($("#b-limit", box).value);
          if (showErrors(submitted.target, { limit: value > 0 ? "" : "Enter an amount above zero." })) return;
          if (!(await busy(submitted))) return;
          if (item) item.limit = value;
          else db.budgets.push({ name: limit.dataset.limit, limit: value });
          store.save();
          box.close();
          paint();
          toast("Budget saved");
        });
      });
      paint();
    }
  },
  rates: {
    name: "Rates and converter",
    render: (root) => {
      const state = { amount: "100", currency: "USD", way: "sell" };
      root.innerHTML = `${note("These are sample rates for the design, not Seylan’s live rates.", true)}<div class="split" style="margin-top:16px"><div class="stackup"><section class="panel"><h2 style="margin-bottom:8px">Exchange rates</h2>${table(["Currency", "Bank buys at~", "Bank sells at#~"], FX.map(([code, name, buy, sell]) => [`${code}<p class="small muted">${name}</p>`, `LKR ${plain(buy)}`, `LKR ${plain(sell)}`]))}</section><section class="panel"><h2 style="margin-bottom:8px">Savings rates</h2>${table(["Account", "Term", "Yearly rate#"], SAVING.map(([name, term, rate]) => [name, term, `${rate}%`]))}</section></div> <section class="panel stackup" id="converter"><h2>Converter</h2><div class="segment" role="radiogroup" aria-label="Direction" style="justify-self:start"><label><input type="radio" name="way" value="sell" checked>I’m buying</label><label><input type="radio" name="way" value="buy">I’m selling</label></div><div class="field"><label for="v-cur">Currency</label><select class="input" id="v-cur" name="currency">${FX.map(([code, name]) => `<option value="${code}">${code}, ${name}</option>`).join("")}</select></div><div class="field"><label for="v-amt">Amount</label><input class="input" id="v-amt" name="amount" inputmode="decimal" value="100"></div><div aria-live="polite"><p class="small muted" id="v-text"></p><p class="balance" style="font-size:28px" id="v-out"></p></div></section></div>`;
      const paint = () => {
        const [code, , buy, sell] = FX.find(([id]) => id === state.currency);
        $("#v-text").textContent = `${state.way === "sell" ? "You’d pay" : "You’d get"} for ${toNumber(state.amount).toLocaleString("en-LK")} ${code}`;
        $("#v-out").innerHTML = money(toNumber(state.amount) * (state.way === "sell" ? sell : buy));
      };
      $("#converter").addEventListener("input", (event) => { state[event.target.name] = event.target.value; paint(); });
      paint();
    }
  },
  calendar: {
    name: "Bank calendar",
    render: (root) => {
      const now = new Date();
      let month = now.getFullYear() === 2027 ? now.getMonth() : 0;
      const paint = () => {
        const first = new Date(2027, month, 1);
        const lead = (first.getDay() + 6) % 7;
        const count = new Date(2027, month + 1, 0).getDate();
        const upcoming = Object.entries(HOLIDAYS).filter(([date]) => Number(date.slice(5, 7)) - 1 >= month).slice(0, 6);
        root.innerHTML = `<div class="split"><section class="panel"><div class="month-head"><button class="btn btn-small" type="button" data-move="-1" ${month === 0 ? "disabled" : ""}>Previous</button><h2 aria-live="polite">${first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2><button class="btn btn-small" type="button" data-move="1" ${month === 11 ? "disabled" : ""}>Next</button></div><div class="month">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => `<b>${day}</b>`).join("")}${"<span></span>".repeat(lead)}${Array.from({ length: count }, (_, i) => { const date = isoDay(new Date(2027, month, i + 1)); const off = (lead + i) % 7 > 4; return `<div class="day ${HOLIDAYS[date] ? "day-holiday" : off ? "day-off" : ""} ${date === today() ? "day-today" : ""}" ${HOLIDAYS[date] ? `title="${HOLIDAYS[date]}"` : ""}>${i + 1}${HOLIDAYS[date] ? `<small>${HOLIDAYS[date]}</small>` : ""}</div>`; }).join("")}</div><div class="legend" style="margin-top:16px"><span><i class="key" style="background:var(--red)"></i>Bank holiday</span><span><i class="key" style="border:1px solid var(--line-strong)"></i>Weekend, closed</span></div></section> <section class="panel"><h2 style="margin-bottom:6px">Next holidays</h2>${upcoming.map(([date, name]) => `<div class="list-row"><div><p>${name}</p><p class="small muted">${new Date(`${date}T00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p></div></div>`).join("")}<p class="small muted" style="margin-top:12px">Dates from the <a class="link" href="https://www.cbsl.gov.lk/en/node/20573" target="_blank" rel="noopener">Central Bank of Sri Lanka</a>. The government can change them.</p></section></div>`;
      };
      root.addEventListener("click", (event) => {
        const move = event.target.closest("[data-move]");
        if (!move) return;
        month = Math.min(11, Math.max(0, month + Number(move.dataset.move)));
        paint();
      });
      paint();
    }
  },
  branches: {
    name: "Branches and ATMs",
    render: (root) => {
      const find = { query: "", kind: "", open: "Colombo" };
      const px = (lon) => (lon - 79.55) * 158;
      const py = (lat) => (9.95 - lat) * 160;
      const outline = COAST.map(([lat, lon]) => [px(lon), py(lat)]);
      const shape = outline.map(([x, y], i) => { const [nx, ny] = outline[(i + 1) % outline.length]; return `${i ? "Q" : `M${(x + outline.at(-1)[0]) / 2} ${(y + outline.at(-1)[1]) / 2}Q`}${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`; }).join("");
      root.innerHTML = `<div class="split branches"><section class="panel"><form class="grid-2" style="margin-bottom:8px"><div class="field"><label for="n-query">Town</label><input class="input" type="search" id="n-query" name="query" placeholder="Try “Kandy”"></div><div class="field"><label for="n-kind">Show</label><select class="input" id="n-kind" name="kind"><option value="">Everything</option><option value="Branch">Branches</option><option value="ATM">ATMs</option></select></div></form><div id="places"></div></section><section class="panel map-panel"><svg class="island" viewBox="0 0 370 660" role="group" aria-label="Map of Sri Lanka"><path class="land" d="${shape}Z"/><g id="pins"></g></svg><div id="place" aria-live="polite"></div></section></div>${note("A sample list for the design, and a simplified map. Use the bank’s own site to check real branches and opening hours.")}`;
      const paint = () => {
        const found = BRANCHES.filter((item) => inEveryLanguage(item.town).includes(find.query.trim().toLowerCase()) && (!find.kind || item.kind === find.kind || item.kind === "Branch and ATM"));
        if (!found.some((item) => item.town === find.open)) find.open = found[0]?.town;
        const item = found.find((place) => place.town === find.open);
        $("#places", root).innerHTML = found.map((place) => `<button class="list-row place ${place.town === find.open ? "is-open" : ""}" type="button" data-town="${place.town}" aria-pressed="${place.town === find.open}"><span class="avatar">${icon("bank", 19)}</span><div><p>${place.town}</p><p class="small muted">${place.kind}</p></div></button>`).join("") || emptyState("No town matches that", "Check the spelling or try a nearby town.");
        $("#pins", root).innerHTML = found.map((place) => `<circle cx="${px(place.lon)}" cy="${py(place.lat)}" r="${place.town === find.open ? 11 : 7}" class="${place.town === find.open ? "is-open" : ""}" data-town="${place.town}"><title>${place.town}</title></circle>`).join("");
        $("#place", root).innerHTML = item ? `<h2>${item.town}</h2><p class="muted">${item.kind}</p><div class="actions" style="margin-top:12px"><a class="btn btn-small" href="https://www.google.com/maps/search/${encodeURIComponent(`Seylan Bank ${item.town}`)}" target="_blank" rel="noopener">Open in Maps</a>${item.kind === "ATM" ? "" : `<a class="btn btn-small" href="services.html?branch=${encodeURIComponent(item.town)}#visit">Book a visit</a>`}</div>` : "";
      };
      root.addEventListener("input", (event) => { find[event.target.name] = event.target.value; paint(); });
      root.addEventListener("submit", (event) => event.preventDefault());
      root.addEventListener("click", (event) => {
        const place = event.target.closest("[data-town]");
        if (!place) return;
        const { scrollTop } = $("#places", root);
        find.open = place.dataset.town;
        paint();
        $("#places", root).scrollTop = scrollTop;
        $(`button[data-town="${find.open}"]`, root).focus({ preventScroll: true });
      });
      paint();
    }
  },
  visit: {
    name: "Book a visit",
    render: (root) => {
      const askedBranch = BRANCHES.find((item) => item.kind !== "ATM" && item.town === new URLSearchParams(location.search).get("branch"))?.town || "";
      const closed = (date) => date && ([0, 6].includes(new Date(`${date}T00:00`).getDay()) || HOLIDAYS[date]);
      const show = sections(root, { book: ["New visit", (node) => flow(node, { action: "Book visit", again: "Book another", fields: [{ name: "branch", label: "Branch", type: "select", value: askedBranch, options: BRANCHES.filter((item) => item.kind !== "ATM").map((item) => item.town) }, { name: "why", label: "What’s it about?", type: "select", options: ["Open an account", "Loans", "Gold loans", "Cards", "Change my details", "Something else"] }, { name: "date", label: "Date", type: "date", full: true, min: () => isoDay(daysFromNow(1)), max: () => isoDay(daysFromNow(60)) }, { name: "time", label: "Time", type: "segment", value: "10:00", options: ["09:00", "10:00", "11:00", "13:00", "14:00"] }], check: (v) => ({ date: HOLIDAYS[v.date] ? `The bank is closed for ${HOLIDAYS[v.date]}. Choose another day.` : closed(v.date) ? "Branches are closed at weekends. Choose a weekday." : db.visits.some((item) => item.date === v.date && item.time === v.time) ? "You already have a visit at this time." : "" }), submit: (v) => { const ref = makeRef("VIS"); db.visits.unshift({ ref, branch: v.branch, why: v.why, date: v.date, time: v.time }); return { title: "Visit booked", text: "Bring your NIC. This is a demo, so no branch was told.", ref }; } })], list: ["Your visits", (node) => { node.innerHTML = `<section class="panel">${table(["Branch", "About", "Date", "Time", "Reference", "Actions#"], db.visits.map((item) => [item.branch, item.why, showDay(item.date), item.time, item.ref, `<button class="btn btn-small" type="button" data-cancel-visit="${item.ref}">Cancel</button>`]), ["No visits booked", "Book one and it will show up here."])}</section>`; }] });
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-cancel-visit]");
        if (!button || !(await askSure("Cancel this visit?", "You can book another time whenever you like.", "Cancel visit"))) return;
        db.visits = db.visits.filter((item) => item.ref !== button.dataset.cancelVisit);
        store.save();
        show("list");
        toast("Visit cancelled");
      });
    }
  },
  dispute: {
    name: "Dispute a payment",
    render: (root) => {
      const payments = [...db.cardTx.map((item) => ({ name: item.name, date: item.date, amount: item.amount, place: db.card.name })),...db.activity.filter((item) => item.amount < 0 && ["Cash", "Bill payment", "QR payment"].includes(item.kind)).map((item) => ({ name: item.name, date: item.date, amount: -item.amount, place: accountById(item.account).name }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12).map((item, i) => ({ ...item, id: String(i) }));
      const chosen = (v) => payments.find((item) => item.id === v.item);
      sections(root, { report: ["Report a payment", (node) => flow(node, { intro: "Tell us about a payment that looks wrong. If you didn’t make it, freeze your card first.", code: true, action: "Send report", again: "Report another", fields: [{ name: "item", label: "Which payment?", type: "select", full: true, options: payments.map((item) => [item.id, `${item.name}, LKR ${plain(item.amount)}, ${showDay(item.date)}`]) }, { name: "why", label: "What went wrong?", type: "picks", options: [{ id: "mine", name: "I didn’t make this payment" }, { id: "twice", name: "I was charged twice" }, { id: "wrong", name: "The amount is wrong" }, { id: "goods", name: "I never got what I paid for" }, { id: "atm", name: "The cash machine didn’t pay out" }] }, { type: "html", show: (v) => v.why === "mine", html: () => note('Someone may have your details. <a class="link" href="cards.html#card">Freeze your card</a> or call 011 2 00 88 88.', true) }, { name: "text", label: "Anything else we should know?", type: "textarea", optional: true, hint: "Never include your password, PIN or one-time codes." }], check: (v) => ({ item: v.item && db.disputes.some((entry) => entry.name === chosen(v).name && entry.paid === chosen(v).date && entry.amount === chosen(v).amount) ? "You already reported this payment." : "" }), submit: (v) => { const item = chosen(v); const ref = makeRef("DSP"); db.disputes.unshift({ ref, date: today(), paid: item.date, name: item.name, amount: item.amount, status: "In review" }); return { title: "Report sent", text: "This is a demo, so nothing reached the bank. You can follow it under Your reports.", ref }; } })], list: ["Your reports", (node) => { node.innerHTML = `<section class="panel">${table(["Payment", "Reported", "Reference", "Status", "Amount#"], db.disputes.map((item) => [esc(item.name), showDay(item.date), item.ref, chip(item.status), money(item.amount)]), ["No reports yet", "Payments you report will show up here."])}</section>`; }] });
    }
  },
  messages: {
    name: "Messages",
    render: (root) => {
      const dates = { start: isoDay(daysFromNow(-30)), end: today() };
      const show = sections(root, {
        inbox: ["Mailbox", (node) => {
          const paint = () => { $("#mail-list", node).innerHTML = db.mail.filter((item) => (!dates.start || item.date >= dates.start) && (!dates.end || item.date <= dates.end)).map((item) => `<button class="list-row mail ${item.unread ? "mail-new" : ""}" type="button" data-mail="${item.id}"><div><strong>${esc(item.subject)}</strong>${item.unread ? '<span class="sr-only"> Unread</span>' : ""}<p class="small muted truncate">${item.fromBank ? "From the bank" : "Sent by you"}. ${esc(item.text)}</p></div><span class="small muted right">${showDay(item.date)}</span></button>`).join("") || emptyState("No messages in these dates", "Choose a wider range to see older messages."); };
          node.innerHTML = `<section class="panel"><form class="grid-2" style="margin-bottom:12px"><div class="field"><label for="m-start">Start date</label><input class="input" type="date" id="m-start" name="start" value="${dates.start}"></div><div class="field"><label for="m-end">End date</label><input class="input" type="date" id="m-end" name="end" value="${dates.end}"></div></form><div id="mail-list"></div></section>`;
          $("form", node).addEventListener("input", (event) => { dates[event.target.name] = event.target.value; paint(); });
          paint();
        }],
        write: ["Write to us", (node) => {
          node.innerHTML = `<div class="split"><div></div><section class="panel"><h2 style="margin-bottom:6px">Other ways to reach us</h2><dl class="facts">${factRows([["Call centre", "011 2 00 88 88"], ["Phone", "011 242 15 97"], ["Email", "info@seylan.lk"], ["Head office", "Seylan Towers", "90 Galle Road, Colombo 3"]])}</dl></section></div>`;
          flow(node.firstElementChild.firstElementChild, { review: false, action: "Send message", again: "Write another", fields: [{ name: "subject", label: "Subject", type: "text", full: true }, { name: "branch", label: "Send to", type: "select", first: false, value: "My branch", options: ["My branch", "Card centre", "Loans team", "Internet banking support"] }, { name: "reply", label: "Reply to me by", type: "segment", value: "Message here", options: ["Message here", "Email", "Phone"] }, { type: "html", html: (v) => v.reply === "Message here" ? "" : note(v.reply === "Email" ? "We’ll email afzal@example.com." : "We’ll call +94 77 000 0123.") }, { name: "text", label: "Message", type: "textarea", hint: "Never include your password, PIN or one-time codes." }], submit: (v) => { db.mail.unshift({ id: `m${Date.now()}`, date: today(), subject: v.subject, text: v.text, fromBank: false, unread: false }); return { title: "Message sent", text: "This is a demo, so nothing reached the bank. You’ll see your message in the mailbox." }; } });
        }]
      });
      root.addEventListener("click", (event) => {
        const button = event.target.closest("[data-mail]");
        if (!button) return;
        const item = db.mail.find((mail) => mail.id === button.dataset.mail);
        item.unread = false;
        store.save();
        showUnread();
        const box = askDialog(`<h2>${esc(item.subject)}</h2><p class="small muted" style="margin:4px 0 14px">${item.fromBank ? "From the bank" : "Sent by you"}, ${showDay(item.date)}</p><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(item.text)}</p><div class="form-actions" style="margin-top:22px"><button class="btn btn-danger" type="button" data-bin-mail>Delete</button><button class="btn" type="button" data-close>Close</button></div>`);
        box.addEventListener("close", () => show("inbox"));
        $("[data-bin-mail]", box).addEventListener("click", () => { db.mail = db.mail.filter((mail) => mail !== item); store.save(); box.close(); toast("Message deleted"); });
      });
    }
  },
  help: { name: "Help", render: (root) => { root.innerHTML = `<div class="split"><section class="panel faq"><h2 style="margin-bottom:6px">Common questions</h2>${FAQ.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("")}</section><section class="panel"><h2 style="margin-bottom:6px">Talk to us</h2><div class="list-row"><div><p>Call centre</p><p class="small muted">011 2 00 88 88</p></div><a class="btn btn-small" href="tel:+94112008888">Call</a></div><div class="list-row"><div><p>Email</p><p class="small muted">info@seylan.lk</p></div><a class="btn btn-small" href="mailto:info@seylan.lk">Email</a></div><div class="list-row"><div><p>Head office</p><p class="small muted">Seylan Towers, 90 Galle Road, Colombo 3</p></div></div><a class="btn btn-wide" href="#messages" style="margin-top:14px">Send a message</a></section></div>`; } }
});
