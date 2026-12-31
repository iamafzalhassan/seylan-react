const TERMS = [[3, "3 months", 7.25], [6, "6 months", 7.5], [12, "12 months", 8], [24, "24 months", 8.5], [60, "60 months", 9]];
const termOf = (v) => TERMS.find(([months]) => months === Number(v.term)) || TERMS[2];
const interestOf = (v) => toNumber(v.amount) * termOf(v)[2] / 100 * termOf(v)[0] / 12;
const asked = new URLSearchParams(location.search).get("account");
const picked = { account: db.accounts.find((account) => account.id === asked)?.id || "salary", query: "", way: "", start: isoDay(daysFromNow(-60)), end: today() };

const statement = () => {
  let running = accountById(picked.account).balance;
  return db.activity.map((item, i) => ({ ...item, i })).filter((item) => item.account === picked.account).sort((a, b) => b.date.localeCompare(a.date) || a.i - b.i).map((item) => {
    const row = { ...item, balance: running };
    running -= item.amount;
    return row;
  });
};
const filtered = () => statement().filter((item) => `${item.name} ${item.kind}`.toLowerCase().includes(picked.query.toLowerCase()) && (!picked.way || (picked.way === "in") === (item.amount > 0)) && (!picked.start || item.date >= picked.start) && (!picked.end || item.date <= picked.end));
const lastStat = (title, item) => `<div class="stat"><p class="small muted">${title}</p>${item ? `<strong>${money(Math.abs(item.amount))}</strong><p class="small muted">${esc(item.name)}, ${showDay(item.date)}</p>` : "<strong>None yet</strong>"}</div>`;

const paintStatement = () => {
  const all = statement();
  const rows = filtered();
  $("#stats").innerHTML = `<div class="stat"><p class="small muted">Balance</p><strong>${money(accountById(picked.account).balance)}</strong><p class="small muted">${accountById(picked.account).number}</p></div>${lastStat("Last money in", all.find((item) => item.amount > 0))}${lastStat("Last money out", all.find((item) => item.amount < 0))}`;
  $("#rows").innerHTML = table(["Details", "Type", "Date", "Balance~", "Amount#"], rows.map((item) => [esc(item.name), item.kind, showDay(item.date), money(item.balance), `<span class="${item.amount > 0 ? "pos" : ""}">${money(Math.abs(item.amount), item.amount > 0 ? "+LKR " : "−LKR ")}</span>`]), ["No transactions match", "Try a wider date range or clear the search."]);
};

runViews({
  balances: {
    name: "Balances",
    actions: () => `<a class="btn btn-primary" href="#open">${icon("plus", 18)}Open an account</a>`,
    render: (root) => {
      const rest = db.accounts.reduce((sum, account) => sum + account.balance, 0);
      root.innerHTML = `<div class="stackup"><section class="panel"><p class="muted">Total balance</p><p class="balance" style="margin-bottom:18px">${money(rest)}</p> <div class="cards">${db.accounts.map((account) => `<a class="acct mesh ${account.mesh}" href="accounts.html?account=${account.id}#history">${RIBBON}<div><p class="acct-name">${esc(account.name)}</p><p class="acct-num">${mask(account.number)}</p></div><div><p class="acct-bal">${money(account.balance)}</p><p class="acct-sub">${account.fixed ? "Matures in 7 months" : "Available now"}</p></div></a>`).join("")}</div></section> <section class="panel"><h2 style="margin-bottom:8px">Account details</h2>${db.accounts.map((account) => `<div class="list-row"><span class="swatch mesh ${account.mesh}"></span><div><p>${esc(account.name)}</p><p class="small muted">${account.number}</p></div><button class="btn btn-small" type="button" data-copy="${account.number}" aria-label="Copy ${esc(account.name)} number">Copy</button></div>`).join("")}</section></div>`;
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-copy]");
        if (!button) return;
        try { await navigator.clipboard.writeText(button.dataset.copy); toast("Account number copied"); } catch { toast(`Copy it from here: ${button.dataset.copy}`); }
      });
    }
  },
  history: {
    name: "Account history",
    actions: () => `<button class="btn" type="button" id="csv">Download CSV</button><button class="btn" type="button" id="print">Print</button>`,
    render: (root) => {
      root.innerHTML = `<section class="panel"><form class="filters"> <div class="field"><label for="h-account">Account</label><select class="input" id="h-account" name="account">${db.accounts.map((account) => `<option value="${account.id}" ${picked.account === account.id ? "selected" : ""}>${esc(account.name)}</option>`).join("")}</select></div> <div class="field"><label for="h-query">Search</label><input class="input" id="h-query" name="query" type="search" value="${esc(picked.query)}"></div> <div class="field"><label for="h-way">Show</label><select class="input" id="h-way" name="way">${[["", "Everything"], ["in", "Money in"], ["out", "Money out"]].map(([id, name]) => `<option value="${id}" ${picked.way === id ? "selected" : ""}>${name}</option>`).join("")}</select></div> <div class="field"><label for="h-start">Start date</label><input class="input" id="h-start" name="start" type="date" value="${picked.start}"></div> <div class="field"><label for="h-end">End date</label><input class="input" id="h-end" name="end" type="date" value="${picked.end}"></div></form> <div class="stats" id="stats"></div><div id="rows"></div></section>`;
      paintStatement();
      root.addEventListener("input", (event) => { picked[event.target.name] = event.target.value; paintStatement(); });
      root.addEventListener("submit", (event) => event.preventDefault());
      $("#print").addEventListener("click", () => window.print());
      $("#csv").addEventListener("click", () => {
        download(`seylan-demo-${picked.account}.csv`, [["Date", "Details", "Type", "Amount", "Balance"], ...filtered().map((item) => [item.date, item.name, item.kind, item.amount.toFixed(2), item.balance.toFixed(2)])]);
        toast("Statement downloaded");
      });
    }
  },
  linked: {
    name: "Other banks",
    render: (root) => {
      const show = sections(root, {
        list: ["Linked accounts", (node) => {
          const outside = db.linked.reduce((sum, account) => sum + account.balance, 0);
          node.innerHTML = `<div class="stackup"><section class="panel"><p class="muted">In other banks</p><p class="balance" style="margin-bottom:14px">${money(outside)}</p>${db.linked.map((account) => `<div class="list-row"><span class="avatar">${icon("bank", 19)}</span><div><p>${esc(account.name)}</p><p class="small muted">${mask(account.number)}</p></div><div class="row-between"><span class="right">${money(account.balance)}</span><button class="btn btn-small" type="button" data-unlink="${account.id}" aria-label="Unlink ${esc(account.name)}">Unlink</button></div></div>`).join("") || emptyState("No linked accounts", "Link one to see it here and pay from it.")}</section>${note("You can pay by QR from a linked account. In the real service, this would run on JustPay, and the other bank would ask you to approve the link.")}</div>`;
        }],
        link: ["Link an account", (node) => flow(node, {
          code: true, action: "Link this account", again: "Link another",
          fields: [{ name: "bank", label: "Bank", type: "select", full: true, options: ["Bank of Ceylon", "Commercial Bank", "Hatton National Bank", "NDB Bank", "People’s Bank", "Sampath Bank"] }, { name: "number", label: "Account number", type: "digits", least: 6, most: 16, wrong: "Enter 6 to 16 digits." }, { name: "kind", label: "Account type", type: "select", first: false, value: "savings", options: [["savings", "Savings"], ["current", "Current"]] }, { name: "agree", type: "check", label: "This account is in my name", must: "You can only link your own accounts." }],
          check: (v) => ({ number: db.linked.some((account) => account.number === digits(v.number)) ? "This account is already linked." : "" }),
          submit: (v) => {
            db.linked.push({ id: `x${Date.now()}`, name: `${v.bank} ${v.kind}`, bank: v.bank, number: digits(v.number), balance: 25000, mesh: ["mesh-ink", "mesh-dusk", "mesh-rose"][db.linked.length % 3], linked: true });
            return { title: "Account linked", text: "This demo gave it a made-up balance of LKR 25,000." };
          }
        })],
        move: ["Bring money here", (node) => {
          if (!db.linked.length) { node.innerHTML = `<section class="panel narrow">${emptyState("No linked accounts", "Link one first, then you can move money from it.")}</section>`; return; }
          flow(node, {
            spends: true, code: true, again: "Move more", action: (v) => `Move LKR ${plain(toNumber(v.amount))}`,
            fields: [{ name: "from", label: "From", type: "accounts", value: db.linked[0].id, options: () => db.linked }, { name: "to", label: "To", type: "accounts" }, { name: "amount", label: "Amount", type: "amount", quick: [5000, 10000, 25000] }],
            slip: (v) => ({ label: "Moving to Seylan", amount: toNumber(v.amount), from: v.from, rows: [["From", accountById(v.from).name], ["To", accountById(v.to).name], ["Left there after this", accountById(v.from).balance - toNumber(v.amount)]] }),
            submit: (v) => {
              const amount = toNumber(v.amount);
              const { name } = accountById(v.from);
              debit({ from: v.from, amount });
              credit({ to: v.to, amount, name, kind: "Own transfer" });
              return { title: "Money moved", text: "This was a demo transfer. No real money moved.", ref: makeRef("JP") };
            }
          });
        }]
      });
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-unlink]");
        if (!button || !(await askSure("Unlink this account?", "You won’t be able to pay from it here. The account itself stays open.", "Unlink"))) return;
        db.linked = db.linked.filter((account) => account.id !== button.dataset.unlink);
        store.save();
        show("list");
        toast("Account unlinked");
      });
    }
  },
  abroad: {
    name: "Money from abroad",
    render: (root) => {
      const buyRate = (code) => FX.find(([id]) => id === code)[2];
      const STAGES = ["Sent", "Reached Seylan", "In your account"];
      const paint = () => {
        root.innerHTML = `<div class="stackup">${note("Rupee amounts use sample rates, not Seylan’s live rates.", true)}${db.abroad.map((item) => `<section class="panel"><div class="panel-head"><div><h2>${esc(item.sender)}</h2><p class="small muted">${esc(item.country)}</p></div><div class="right"><p class="acct-bal">${money(item.sent * buyRate(item.currency))}</p><p class="small muted">${item.currency} ${plain(item.sent)}</p></div></div><ol class="track">${STAGES.map((stage, i) => `<li class="${i < item.stage ? "is-done" : ""}">${stage}</li>`).join("")}</ol><div class="row-between" style="margin-top:14px"><p class="small muted">${item.ref}, ${showDay(item.date)}</p>${item.stage === 2 ? `<button class="btn btn-primary btn-small" type="button" data-collect="${item.ref}">Collect</button>` : ""}</div></section>`).join("")}</div>`;
      };
      root.addEventListener("click", (event) => {
        const button = event.target.closest("[data-collect]");
        if (!button) return;
        const item = db.abroad.find((entry) => entry.ref === button.dataset.collect);
        const amount = Math.round(item.sent * buyRate(item.currency) * 100) / 100;
        const box = askDialog(`<h2>Collect ${money(amount)}</h2><p class="muted" style="margin-top:8px">${item.currency} ${plain(item.sent)} at ${plain(buyRate(item.currency))} rupees each.</p><form novalidate autocomplete="off"><div class="field"><label for="a-to">Put it in</label><select class="input" id="a-to" name="to">${spendable().map((account) => `<option value="${account.id}">${esc(account.name)}</option>`).join("")}</select></div><div class="field"><label for="a-why">What it’s for</label><select class="input" id="a-why" name="why">${["Family support", "Savings", "Salary", "Gift"].map((item) => `<option value="${item}">${item}</option>`).join("")}</select></div><div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">Collect money</button></div></form>`);
        box.addEventListener("submit", async (submitted) => {
          submitted.preventDefault();
          if (!(await busy(submitted))) return;
          credit({ to: $("#a-to", box).value, amount, name: item.sender, kind: "From abroad" });
          item.stage = 3;
          store.save();
          box.close();
          paint();
          toast("Money added to your account");
        });
      });
      paint();
    }
  },
  letters: { name: "Letters and certificates", render: (root) => flow(root, { intro: "Ask for a signed letter from the bank. You’d collect it from your branch or get it by email.", code: true, action: "Request letter", again: "Request another", fields: [{ name: "kind", label: "What do you need?", type: "picks", value: "balance", options: [{ id: "balance", name: "Balance confirmation", text: "Often asked for by embassies", icon: "bill" }, { id: "tax", name: "Tax certificate", text: "Interest earned and tax taken", icon: "coins" }, { id: "account", name: "Account confirmation", text: "Shows that you hold the account", icon: "bank" }] }, { name: "account", label: "Account", type: "accounts", options: () => db.accounts }, { name: "year", label: "Tax year", type: "select", full: true, first: false, value: "2025/26", options: ["2025/26", "2024/25", "2023/24"], show: (v) => v.kind === "tax" }, { name: "to", label: "Address it to", missing: "Enter who the letter is for.", type: "text", full: true, placeholder: "For example, the visa section of an embassy", show: (v) => v.kind !== "tax" }, { name: "language", label: "Language", type: "segment", value: "English", options: ["English", "Sinhala", "Tamil"] }, { name: "way", label: "How would you like to get it?", type: "segment", value: "Email", options: ["Email", "Collect at branch"] }], submit: (v) => ({ title: "Letter requested", text: "You can follow it under Your requests. This demo doesn’t create a letter.", ref: recordRequest({ balance: "Balance confirmation", tax: "Tax certificate", account: "Account confirmation" }[v.kind], accountById(v.account).name) }) }) },
  open: { name: "Open an account", render: (root) => flow(root, { intro: "Choose what you’re saving for. Your branch reviews the request before any money moves.", code: true, spends: true, action: "Send request", again: "Open another", fields: [{ name: "kind", label: "Account type", type: "segment", value: "Savings", options: ["Savings", "Fixed deposit", "Children’s savings"] }, { name: "nick", label: "Account name", type: "text", placeholder: "For example, Holiday fund" }, { name: "child", label: "Child’s full name", type: "text", show: (v) => v.kind === "Children’s savings" }, { name: "birth", label: "Child’s date of birth", type: "date", max: () => today(), min: () => isoDay(daysFromNow(-6570)), show: (v) => v.kind === "Children’s savings" }, { name: "from", label: "Pay the first deposit from", type: "accounts" }, { name: "amount", label: "First deposit", type: "amount", quick: [10000, 50000, 100000] }, { name: "term", label: "Keep it for", type: "segment", value: 12, options: TERMS.map(([months, name]) => [months, name]), show: (v) => v.kind === "Fixed deposit" }, { name: "payout", label: "Pay interest", type: "segment", value: "At the end", options: ["Every month", "At the end"], show: (v) => v.kind === "Fixed deposit" }, { name: "renew", label: "When it ends", type: "select", full: true, first: false, value: "Renew with interest", options: ["Renew with interest", "Renew and pay out interest", "Pay everything to my account"], show: (v) => v.kind === "Fixed deposit" }, { type: "html", show: (v) => v.kind === "Fixed deposit", html: (v) => note(`At a sample rate of ${termOf(v)[2]}% a year, you’d earn about LKR ${plain(interestOf(v))} before tax over ${termOf(v)[1]}. This isn’t a live rate.`) }, { name: "agree", type: "check", label: "I confirm these details are correct", must: "Tick this to continue." }], slip: (v) => ({ label: `First deposit, ${v.kind.toLowerCase()}`, amount: toNumber(v.amount), from: v.from, rows: [["Name", v.nick], ["From", accountById(v.from).name], v.kind === "Fixed deposit" && ["Interest earned", interestOf(v), "Estimate, before tax"]] }), submit: (v) => ({ title: "Request sent", text: "We’ll message you when the account is ready. No money has moved yet.", ref: recordRequest(v.kind === "Savings" ? "Savings account" : v.kind, v.nick) }) }) },
  requests: { name: "Your requests", render: (root) => { root.innerHTML = `<section class="panel">${table(["Request", "Details", "Date", "Reference", "Status#"], db.requests.map((item) => [esc(item.type), esc(item.detail), showDay(item.date), item.ref, chip(item.status)]))}</section>`; } }
});
