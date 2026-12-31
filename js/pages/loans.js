const share = (value, min, max) => ((value - min) / (max - min)) * 100;
const loanById = (id) => db.loans.find((loan) => loan.id === id);
const goldLoans = () => db.loans.filter((loan) => loan.gold);
const loanEvent = (loan, type, amount) => { const ref = makeRef("LN"); db.loanEvents.unshift({ ref, date: today(), name: `${loan.name} ${loan.number}`, type, amount, status: "Paid" }); return ref; };
const loanCard = (loan) => `<section class="panel"><div class="panel-head" style="margin-bottom:8px"><div><h2>${loan.name}</h2><p class="small muted">${loan.detail}, ${loan.number}</p></div></div><p class="muted small">Left to pay</p><p class="balance" style="font-size:28px">${money(loan.left)}</p>${meter(pct(loan.total - loan.left, loan.total), `${pct(loan.total - loan.left, loan.total)}% paid`)}<p class="small muted">${pct(loan.total - loan.left, loan.total)}% paid of ${money(loan.total)}</p><dl class="facts" style="margin-top:8px"><div><dt>${loan.gold ? "Redeem by" : "Next payment"}</dt><dd>${showDay(loan.due)}</dd></div><div><dt>Interest</dt><dd>${loan.rate}% a year</dd></div></dl></section>`;
const deposit = db.accounts.find((account) => account.fixed);
const ceiling = Math.floor(deposit.balance * 0.8);
const monthly = (amount, rate, months) => { const r = rate / 1200; return r ? amount * r / (1 - (1 + r) ** -months) : amount / months; };

runViews({
  loans: { name: "Your loans", actions: () => `<a class="btn btn-primary" href="#calculator">Loan calculator</a>`, render: (root) => { root.innerHTML = `<div class="stats"><div class="stat" style="background:var(--panel)"><p class="small muted">Left to pay in total</p><strong>${money(db.loans.reduce((sum, loan) => sum + loan.left, 0))}</strong></div></div><div class="halves">${db.loans.map(loanCard).join("")}</div>`; } },
  gold: {
    name: "Gold loans",
    render: (root) => flow(root, {
      code: true, again: "Do something else",
      action: (v) => v.what === "pay" ? `Pay LKR ${plain(toNumber(v.amount))}` : `Borrow LKR ${plain(toNumber(v.amount))}`,
      warn: (v) => v.what === "pay" ? "Part payments can’t be reversed." : "A top-up raises what you owe and the interest you pay.",
      fields: [{ name: "what", label: "What would you like to do?", type: "segment", value: "pay", options: [["pay", "Pay part of it"], ["top", "Borrow more"]] }, { name: "loan", label: "Gold loan", type: "select", full: true, value: "g1", first: false, options: () => goldLoans().map((loan) => [loan.id, `${loan.number}, ${loan.detail}`]) }, { type: "html", html: (v) => { const loan = loanById(v.loan); return note(v.what === "pay" ? `LKR ${plain(loan.left)} left to pay. Redeem by ${showDay(loan.due)}.` : `You can borrow up to LKR ${plain(loan.extra)} more against these items.`); } }, { name: "amount", label: "Amount", type: "amount" }, { name: "account", label: (v) => v.what === "pay" ? "Pay from" : "Send the money to", type: "accounts", options: (v) => v.what === "pay" ? payers() : spendable() }],
      change: (name, v) => { if (v.what === "pay" && accountById(v.account).minor) v.account = "salary"; },
      check: (v) => { const loan = loanById(v.loan); const amount = toNumber(v.amount); return { amount: v.what === "pay" && db.safety.frozen ? FROZEN : v.what === "top" ? (amount > loan.extra ? `You can borrow up to LKR ${plain(loan.extra)} more.` : "") : amount > loan.left ? `You only owe LKR ${plain(loan.left)}.` : amount > accountById(v.account).balance ? `That’s more than the LKR ${plain(accountById(v.account).balance)} in ${accountById(v.account).name}.` : "" }; },
      slip: (v) => { const loan = loanById(v.loan); const amount = toNumber(v.amount); return { label: v.what === "pay" ? "Paying off" : "Borrowing", amount, from: v.account, rows: [["Loan", loan.number, loan.detail], [v.what === "pay" ? "From" : "To", accountById(v.account).name], ["You’ll owe", Math.max(0, loan.left + (v.what === "pay" ? -amount : amount))]] }; },
      submit: (v) => {
        const loan = loanById(v.loan);
        const amount = toNumber(v.amount);
        if (v.what === "pay") { debit({ from: v.account, amount, name: `Gold loan ${loan.number}`, kind: "Loan payment" }); loan.left = cents(loan.left - amount); }
        else { credit({ to: v.account, amount, name: `Gold loan ${loan.number}`, kind: "Loan" }); loan.left = cents(loan.left + amount); loan.total = cents(loan.total + amount); loan.extra = cents(loan.extra - amount); }
        return { title: v.what === "pay" ? "Payment made" : "Money added to your account", text: "This was a demo. No real money moved.", ref: loanEvent(loan, v.what === "pay" ? "Part payment" : "Top-up", amount) };
      }
    })
  },
  deposit: { name: "Borrow against a deposit", render: (root) => flow(root, { intro: "Borrow without breaking your fixed deposit. It keeps earning interest while it secures the loan.", code: true, action: "Send request", again: "Start again", warn: "If the loan isn’t repaid, the bank can take what’s owed from your deposit.", fields: [{ type: "html", html: () => note(`${deposit.name} ${mask(deposit.number)} holds LKR ${plain(deposit.balance)}. In this demo you can borrow up to 80% of it.`) }, { name: "amount", label: "Amount to borrow", type: "amount", quick: [100000, 250000, 500000] }, { name: "months", label: "Pay it back over", type: "segment", value: 12, options: [[6, "6 months"], [12, "12 months"], [24, "24 months"]] }, { name: "why", label: "What is it for?", type: "select", full: true, options: ["Education", "Medical", "Home improvement", "Business", "Personal"] }, { name: "to", label: "Send the money to", type: "accounts" }, { name: "agree", label: "I agree to use my fixed deposit as security", type: "check", must: "Tick this to continue." }], check: (v) => ({ amount: toNumber(v.amount) > ceiling ? `You can borrow up to LKR ${plain(ceiling)}.` : "" }), slip: (v) => ({ label: "You’d like to borrow", amount: toNumber(v.amount), from: "fixed", rows: [["To", accountById(v.to).name], ["Monthly payment", monthly(toNumber(v.amount), 12, Number(v.months)), "Estimate at a sample 12% a year"]] }), submit: (v) => ({ title: "Request sent", text: "You can follow it under Your requests. No money has moved yet.", ref: recordRequest("Loan against deposit", `LKR ${plain(toNumber(v.amount))} over ${v.months} months`) }) }) },
  calculator: {
    name: "Loan calculator",
    render: (root) => {
      const state = { amount: 1000000, rate: 14, years: 5 };
      const sliders = [["amount", "Amount", 50000, 20000000, 50000, (n) => `LKR ${n.toLocaleString("en-LK")}`], ["rate", "Interest rate", 5, 30, 0.25, (n) => `${n}% a year`], ["years", "Pay it back over", 1, 25, 1, (n) => `${n} ${n === 1 ? "year" : "years"}`]];
      root.innerHTML = `<div class="split"><section class="panel stackup" style="gap:26px">${sliders.map(([name, label, min, max, by, text]) => `<div class="range-row"><div><label for="c-${name}">${label}</label><output id="o-${name}">${text(state[name])}</output></div><input class="range" type="range" id="c-${name}" name="${name}" min="${min}" max="${max}" step="${by}" value="${state[name]}" style="--at:${share(state[name], min, max)}" aria-valuetext="${text(state[name])}"></div>`).join("")}${note("This is only a guide. The bank sets the real rate when you apply.")}</section><aside class="slip" id="result" aria-live="polite"></aside></div>`;
      const paint = () => {
        const months = state.years * 12;
        const each = monthly(state.amount, state.rate, months);
        const interest = each * months - state.amount;
        $("#result", root).innerHTML = `<div class="slip-top mesh">${RIBBON}<p>Monthly payment</p><p class="slip-amt">${money(each)}</p></div><div class="slip-body" style="padding-top:20px"><div class="bar" aria-hidden="true"><i style="flex:${state.amount};background:#7d0a10"></i><i style="flex:${Math.max(interest, 1)};background:#f0777b"></i></div><ul class="bar-list"><li><i class="key" style="background:#7d0a10"></i>Loan<b>${money(state.amount)}</b></li><li><i class="key" style="background:#f0777b"></i>Interest<b>${money(interest)}</b></li></ul><dl class="facts" style="margin-top:8px"><div><dt>You’d pay back</dt><dd>${money(each * months)}</dd></div></dl></div>`;
      };
      root.addEventListener("input", (event) => {
        const { name, value } = event.target;
        state[name] = Number(value);
        const text = sliders.find(([id]) => id === name)[5](state[name]);
        $(`#o-${name}`).textContent = text;
        event.target.setAttribute("aria-valuetext", text);
        event.target.style.setProperty("--at", share(state[name], event.target.min, event.target.max));
        paint();
      });
      paint();
    }
  },
  history: { name: "Loan history", render: (root) => { root.innerHTML = `<section class="panel">${table(["Loan", "Type", "Date", "Reference", "Status", "Amount#"], db.loanEvents.map((item) => [esc(item.name), item.type, showDay(item.date), item.ref, chip(item.status), money(item.amount)]))}</section>`; } }
});
