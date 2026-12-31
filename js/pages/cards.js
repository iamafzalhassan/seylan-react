const card = db.card;
const PLANS = [[3, "3 months", 2], [6, "6 months", 4], [12, "12 months", 7]];
const REWARDS = [{ id: "bill1", name: "LKR 1,000 off your card bill", points: 1000, credit: 1000, icon: "card" }, { id: "bill5", name: "LKR 5,000 off your card bill", points: 5000, credit: 5000, icon: "card" }, { id: "food", name: "Supermarket voucher, LKR 2,500", points: 2500, icon: "gift" }, { id: "fuel", name: "Fuel voucher, LKR 3,000", points: 3000, icon: "gift" }, { id: "phone", name: "Phone voucher, LKR 10,000", points: 10000, icon: "gift" }];
const rewardById = (id) => REWARDS.find((reward) => reward.id === id);
const inUse = () => !card.blocked;
const txTable = (list) => table(["Where", "Category", "Date", "Amount#"], list.map((item) => [esc(item.name), item.category, showDay(item.date), money(item.amount)]));
const plastic = () => `<div class="plastic mesh ${card.frozen || card.blocked ? "is-frozen" : ""}">${RIBBON}<div class="plastic-row" style="align-items:flex-start"><strong>${card.name}</strong><span>${card.blocked ? "Blocked" : card.frozen ? "Frozen" : ""}</span></div><p class="plastic-num">•••• •••• •••• ${card.number}</p><div class="plastic-row"><span>${esc(db.user.name)}</span><span>08/29</span></div></div>`;
const blockedNote = (root) => { root.innerHTML = `<section class="panel narrow">${emptyState("This card is blocked", 'You reported it lost or stolen. A replacement has been requested. <a class="link" href="#card">See your card</a>')}</section>`; };

runViews({
  card: {
    name: "Your card",
    actions: () => `<a class="btn btn-primary" href="#pay">Pay card bill</a>`,
    render: (root) => {
      const used = card.limit - card.available;
      root.innerHTML = `<div class="halves"><section class="panel">${plastic()} <div style="margin-top:22px"><p class="muted">Available to spend</p><p class="balance">${money(card.available)}</p>${meter(pct(used, card.limit), `${pct(used, card.limit)}% of limit used`)}<p class="small muted">${money(used)} used of ${money(card.limit)}</p></div></section> <div class="stackup"><section class="panel"><h2 style="margin-bottom:6px">Latest bill</h2><dl class="facts">${factRows([["Amount due", card.owed], ["Minimum payment", card.minimum], ["Pay by", card.owed ? showDay(card.due) : "Nothing due"]])}</dl></section> <section class="panel"><h2 style="margin-bottom:6px">Card controls</h2>${card.blocked ? note("This card is blocked for good. Your replacement will arrive with new controls.", true) : `${toggleRow("frozen", "Freeze card", "Stops all new payments until you unfreeze it.", card.frozen)}<a class="btn btn-wide" href="#controls" style="margin-top:12px">All card controls</a>`}</section></div></div> <section class="panel" style="margin-top:16px"><div class="panel-head"><h2>Latest transactions</h2><a class="link small" href="#transactions">See all</a></div>${txTable(db.cardTx.slice(0, 4))}</section>`;
      root.addEventListener("change", (event) => {
        const { name, checked } = event.target;
        if (db.safety.frozen) { event.target.checked = true; toast(FROZEN); return; }
        card[name] = checked;
        store.save();
        if (name === "frozen") { $(".plastic", root).outerHTML = plastic(); toast(checked ? "Card frozen" : "Card unfrozen"); }
        else toast("Card controls saved");
      });
    }
  },
  transactions: { name: "Card transactions", actions: () => `<a class="btn" href="#statement">Request a statement</a>`, render: (root) => sections(root, { open: ["Not billed yet", (node) => { const list = db.cardTx.filter((item) => !item.billed); node.innerHTML = `<section class="panel"><div class="stats"><div class="stat"><p class="small muted">Total not billed yet</p><strong>${money(list.reduce((sum, item) => sum + item.amount, 0))}</strong></div></div>${txTable(list)}</section>`; }], billed: ["Last bill", (node) => { const list = db.cardTx.filter((item) => item.billed); node.innerHTML = `<section class="panel"><div class="stats"><div class="stat"><p class="small muted">Total on last bill</p><strong>${money(list.reduce((sum, item) => sum + item.amount, 0))}</strong></div></div>${txTable(list)}</section>`; }] }) },
  pay: {
    name: "Pay card bill",
    render: (root) => flow(root, {
      spends: true, again: "Pay again", action: (v) => `Pay LKR ${plain(toNumber(v.amount))}`,
      fields: [{ name: "how", label: "How much?", type: "segment", value: "full", options: [["full", "Full amount"], ["minimum", "Minimum"], ["other", "Other amount"]] }, { type: "html", show: (v) => v.how === "minimum", html: () => note("Paying only the minimum means interest is charged on the rest.", true) }, { name: "amount", label: "Amount", type: "amount", value: () => card.owed ? plain(card.owed) : "" }, { name: "from", label: "Pay from", type: "accounts" }],
      change: (name, v) => { if (name === "how") v.amount = v.how === "full" ? plain(card.owed) : v.how === "minimum" ? plain(Math.min(card.minimum, card.owed)) : ""; if (name === "amount") v.how = "other"; },
      check: (v) => ({ amount: toNumber(v.amount) > card.limit - card.available ? `You only owe LKR ${plain(card.limit - card.available)} in total.` : "" }),
      slip: (v) => ({ label: "Paying your card", amount: toNumber(v.amount), from: v.from, rows: [["Card", card.name, mask(card.number)], ["From", accountById(v.from).name], ["Still due after this", Math.max(0, card.owed - toNumber(v.amount))]] }),
      submit: (v) => {
        const amount = toNumber(v.amount);
        debit({ from: v.from, amount, name: `${card.name} payment`, kind: "Card payment" });
        card.available = cents(card.available + amount);
        card.owed = Math.max(0, cents(card.owed - amount));
        card.minimum = Math.min(Math.max(0, cents(card.minimum - amount)), card.owed);
        return { title: "Card payment made", text: "This was a demo payment. No real money moved.", ref: makeRef("CRD") };
      }
    })
  },
  instalments: {
    name: "Pay in instalments",
    render: (root) => {
      const able = () => db.cardTx.filter((item) => !item.billed && !item.plan && item.amount >= 5000 && item.category !== "Cash");
      const keyOf = (item) => String(db.cardTx.length - db.cardTx.indexOf(item));
      const chosen = (v) => able().find((item) => keyOf(item) === v.item);
      const costOf = (v) => { const item = chosen(v); const [, , fee] = PLANS.find(([months]) => months === Number(v.months)); const total = item ? item.amount * (1 + fee / 100) : 0; return { fee: item ? total - item.amount : 0, total, each: total / Number(v.months) }; };
      const show = sections(root, {
        fresh: ["Split a purchase", (node) => {
          if (card.blocked) return blockedNote(node);
          if (!able().length) { node.innerHTML = `<section class="panel narrow">${emptyState("Nothing to split", "Purchases of LKR 5,000 or more that aren’t billed yet will show up here.")}</section>`; return; }
          flow(node, {
            code: true, again: "Split another", action: "Start this plan", warn: "The full amount still counts towards your card limit until you’ve paid it.",
            fields: [{ name: "item", label: "Purchase", type: "picks", options: () => able().map((item) => ({ id: keyOf(item), name: item.name, text: `${money(item.amount)}, ${showDay(item.date)}`, icon: "card" })) }, { name: "months", label: "Pay over", type: "segment", value: 6, options: PLANS.map(([months, name]) => [months, name]) }, { type: "html", html: (v) => { const cost = costOf(v); return `<div class="stats" style="margin:0"><div class="stat"><p class="small muted">Each month</p><strong>${money(cost.each)}</strong></div><div class="stat"><p class="small muted">Fee</p><strong>${money(cost.fee)}</strong></div><div class="stat"><p class="small muted">Total</p><strong>${money(cost.total)}</strong></div></div><p class="hint" style="margin-top:8px">Sample fees, not Seylan’s real ones.</p>`; } }],
            rows: (v) => { const cost = costOf(v); return [["Each month", cost.each], ["Fee", cost.fee], ["Total", cost.total]]; },
            submit: (v) => {
              const item = chosen(v);
              const cost = costOf(v);
              const ref = makeRef("PLN");
              item.plan = true;
              db.plans.unshift({ ref, name: item.name, months: Number(v.months), paid: 0, each: cost.each, total: cost.total, next: card.due });
              return { title: "Plan started", text: "The first payment goes on your next bill. This was a demo, so your real card isn’t affected.", ref };
            }
          });
          node.addEventListener("click", (event) => { if (event.target.closest("[data-again]") && !able().length) show("fresh"); });
        }],
        plans: ["Your plans", (node) => { node.innerHTML = `<section class="panel">${table(["Purchase", "Paid so far", "Next payment", "Reference", "Each month#"], db.plans.map((plan) => [esc(plan.name), `${plan.paid} of ${plan.months}`, showDay(plan.next), plan.ref, money(plan.each)]), ["No plans yet", "Split a purchase and it will show up here."])}</section>`; }]
      });
    }
  },
  rewards: {
    name: "Reward points",
    render: (root) => {
      sections(root, {
        use: ["Use points", (node) => flow(node, {
          intro: "Turn your card points into money off or vouchers. These are sample rewards.",
          again: "Use more points", action: (v) => `Use ${rewardById(v.reward)?.points.toLocaleString("en-LK") || ""} points`,
          fields: [{ type: "html", html: () => `<div class="stats" style="margin:0"><div class="stat"><p class="small muted">Your points</p><strong>${db.points.toLocaleString("en-LK")}</strong></div></div>` }, { name: "reward", label: "Reward", type: "picks", options: REWARDS.map((item) => ({ ...item, text: `${item.points.toLocaleString("en-LK")} points` })) }],
          check: (v) => ({ reward: v.reward && rewardById(v.reward).points > db.points ? "You don’t have enough points for this yet." : rewardById(v.reward)?.credit > card.owed ? `Your bill is only LKR ${plain(card.owed)}.` : "" }),
          submit: (v) => {
            const reward = rewardById(v.reward);
            const ref = makeRef("RWD");
            db.points -= reward.points;
            if (reward.credit) { card.owed = cents(card.owed - reward.credit); card.available = cents(card.available + reward.credit); card.minimum = Math.min(card.minimum, card.owed); }
            db.redeemed.unshift({ ref, date: today(), name: reward.name, points: reward.points });
            return { title: reward.credit ? "Taken off your bill" : "Voucher ready", text: reward.credit ? `Your card bill is now LKR ${plain(card.owed)}.` : "The real service would send the voucher by SMS. This demo doesn’t create one.", ref };
          }
        })],
        history: ["Points history", (node) => { node.innerHTML = `<section class="panel">${table(["Reward", "Date", "Reference", "Points#"], db.redeemed.map((item) => [item.name, showDay(item.date), item.ref, `−${item.points.toLocaleString("en-LK")}`]), ["No points used yet", "Rewards you choose will show up here."])}</section>`; }]
      });
    }
  },
  spending: {
    name: "Spending",
    render: (root) => {
      const totals = Object.entries(db.cardTx.reduce((sum, item) => ({ ...sum, [item.category]: (sum[item.category] || 0) + item.amount }), {})).sort((a, b) => b[1] - a[1]);
      const all = totals.reduce((sum, [, value]) => sum + value, 0);
      root.innerHTML = `<div class="halves"><section class="panel"><p class="muted">Spent in the last 30 days</p><p class="balance" style="margin-bottom:22px">${money(all)}</p><ul class="hbars">${totals.map(([name, value]) => `<li title="${name}: ${pct(value, all)}% of spending"><span>${name}</span><span>${money(value)} <span class="muted small">${pct(value, all)}%</span></span><i style="width:${value / totals[0][1] * 100}%"></i></li>`).join("")}</ul></section> <section class="panel"><h2 style="margin-bottom:6px">Biggest payments</h2>${[...db.cardTx].sort((a, b) => b.amount - a.amount).slice(0, 5).map((item) => `<div class="list-row"><div><p>${esc(item.name)}</p><p class="small muted">${showDay(item.date)}</p></div><span>${money(item.amount)}</span></div>`).join("")}</section></div>`;
    }
  },
  virtual: {
    name: "Virtual cards",
    actions: () => `<button class="btn btn-primary" type="button" data-new-virtual>${icon("plus", 18)}New virtual card</button>`,
    render: (root) => {
      if (!inUse()) { blockedNote(root); return; }
      const find = (id) => db.virtual.find((item) => item.id === id);
      const state = (item) => item.used ? "Used" : item.frozen || card.frozen ? "Frozen" : item.once ? "Single use" : "Ready";
      const paint = () => {
        root.innerHTML = `<section class="panel"><p class="muted" style="margin-bottom:16px">Shop online without giving out your real card number. Payments still go on your ${card.name}.</p>${db.virtual.length ? `<div class="goals">${db.virtual.map((item) => `<article class="goal"><div class="goal-top mesh ${item.once ? "mesh-dusk" : "mesh-ink"} ${state(item) === "Frozen" || item.used ? "is-off" : ""}">${RIBBON}<div><h2>${esc(item.name)}</h2><p class="small">•••• ${item.number}</p></div><p class="small">${state(item)}</p></div><div class="goal-body"><p><strong>${money(item.spent)}</strong> <span class="muted">of ${money(item.limit)}</span></p>${meter(pct(item.spent, item.limit), `${pct(item.spent, item.limit)}% of limit used`)}<div class="actions">${item.used ? "" : `<button class="btn btn-small" type="button" data-show-virtual="${item.id}">Details</button><button class="btn btn-small" type="button" data-try-virtual="${item.id}">Try a payment</button><button class="btn btn-small" type="button" data-freeze-virtual="${item.id}">${item.frozen ? "Unfreeze" : "Freeze"}</button>`}<button class="btn btn-small" type="button" data-drop-virtual="${item.id}">Delete</button></div></div></article>`).join("")}</div>` : emptyState("No virtual cards", "Create one for online shopping or a free trial.")}</section>`;
      };
      const create = () => askForm({ title: "New virtual card", fields: [{ name: "name", label: "Card name", placeholder: "For example, Free trial" }, { name: "once", label: "How will you use it?", options: [["", "Again and again"], ["yes", "Only once"]] }, { name: "limit", label: "Most it can spend, in LKR", amount: true }], yes: "Create card", check: (v) => ({ name: v.name ? "" : "Enter a card name.", limit: v.limit > card.limit ? `Choose LKR ${plain(card.limit)} or less.` : "" }), save: (v) => { db.virtual.push({ id: `v${Date.now()}`, name: v.name, once: v.once === "yes", number: String(1000 + Math.floor(Math.random() * 9000)), limit: v.limit, spent: 0, frozen: false, used: false }); paint(); toast("Virtual card created"); } });
      const tryPayment = (item) => askForm({ title: "Try a payment", text: "This pretends an online shop is charging the card.", fields: [{ name: "amount", label: "Amount, in LKR", amount: true }], yes: "Pay", check: (v) => ({ amount: db.safety.frozen ? FROZEN : item.frozen || card.frozen ? "Unfreeze your card first." : !card.online ? "Turn on online payments in Card controls first." : card.most && v.amount > card.most ? `Your limit for one payment is LKR ${plain(card.most)}.` : v.amount > Math.min(item.limit - item.spent, card.available) ? `This card can spend up to LKR ${plain(Math.min(item.limit - item.spent, card.available))}.` : "" }), save: (v) => { item.spent = cents(item.spent + v.amount); item.used = item.once; card.available = cents(card.available - v.amount); db.cardTx.unshift({ date: today(), name: item.name, category: "Shopping", amount: v.amount, billed: false }); paint(); toast(item.once ? "Paid. This card can’t be used again" : "Payment made"); } });
      main.onclick = (event) => { if (event.target.closest("[data-new-virtual]")) create(); };
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-show-virtual], [data-try-virtual], [data-freeze-virtual], [data-drop-virtual]");
        if (!button) return;
        const { showVirtual, tryVirtual, freezeVirtual, dropVirtual } = button.dataset;
        const item = find(showVirtual || tryVirtual || freezeVirtual || dropVirtual);
        if (tryVirtual) tryPayment(item);
        if (showVirtual && await askCode()) askDialog(`<h2>${esc(item.name)}</h2><dl class="facts" style="margin:12px 0 16px">${factRows([["Card number", `0000 0000 0000 ${item.number}`], ["Expires", "08/29"], ["Security code", "000"]])}</dl>${note("These numbers are made up and don’t work in any shop.")}<div class="form-actions" style="margin-top:22px"><button class="btn btn-primary" type="button" data-close>Close</button></div>`);
        if (freezeVirtual) { if (!(await busy(button))) return; item.frozen = !item.frozen; store.save(); paint(); toast(item.frozen ? "Card frozen" : "Card unfrozen"); }
        if (dropVirtual && await askSure("Delete this virtual card?", "Shops that saved it won’t be able to charge it again.", "Delete")) { db.virtual = db.virtual.filter((other) => other !== item); store.save(); paint(); toast("Virtual card deleted"); }
      });
      paint();
    }
  },
  subscriptions: {
    name: "Subscriptions",
    render: (root) => {
      const paint = () => {
        const active = db.subs.filter((item) => item.on);
        const cost = active.reduce((sum, item) => sum + item.amount, 0);
        const waste = active.filter((item) => item.idle > 30);
        root.innerHTML = `<section class="panel"><div class="stats"><div class="stat"><p class="small muted">Each month</p><strong>${money(cost)}</strong></div><div class="stat"><p class="small muted">Each year</p><strong>${money(cost * 12)}</strong></div><div class="stat"><p class="small muted">You could save each year</p><strong>${money(waste.reduce((sum, item) => sum + item.amount, 0) * 12)}</strong></div></div>${db.subs.map((item) => `<div class="list-row"><span class="avatar">${esc(initials(item.name))}</span><div style="flex:1"><p>${esc(item.name)}</p><p class="small muted">${item.on ? `Next payment ${showDay(item.next)}` : "Stopped"}</p>${item.on && item.idle > 30 ? `<p class="small warn-text">Not used for ${item.idle} days</p>` : ""}</div><div class="row-between"><span>${money(item.amount)}</span><button class="btn btn-small" type="button" data-sub="${item.id}">${item.on ? "Stop" : "Allow again"}</button></div></div>`).join("")}</section><div style="margin-top:16px">${note("Stopping blocks the payment. You may still need to cancel with the company.")}</div>`;
      };
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-sub]");
        const item = button && db.subs.find((sub) => sub.id === button.dataset.sub);
        if (!item || !(await (item.on ? askSure(`Stop ${esc(item.name)}?`, "We’ll refuse the next payment they ask for.", "Stop payments") : busy(button)))) return;
        item.on = !item.on;
        store.save();
        paint();
        toast(item.on ? "Payments allowed again" : "Payments stopped");
      });
      paint();
    }
  },
  controls: {
    name: "Card controls",
    render: (root) => {
      if (!inUse()) { blockedNote(root); return; }
      root.innerHTML = `<div class="halves"><section class="panel"><h2 style="margin-bottom:6px">Where it works</h2>${toggleRow("online", "Online payments", "Websites and apps.", card.online)}${toggleRow("overseas", "Payments abroad", "Shops and cash machines outside Sri Lanka.", card.overseas)}${toggleRow("tap", "Tap to pay", "Contactless payments in shops.", card.tap)}${toggleRow("atm", "Cash machines", "Taking out cash with this card.", card.atm)}</section><section class="panel"><h2 style="margin-bottom:6px">Extra protection</h2>${toggleRow("gambling", "Block gambling", "Refuses betting sites and casinos. Turning this off takes 48 hours.", card.gambling)}<div class="field" style="margin-top:14px"><label for="c-most">Most for one payment</label><select class="input" id="c-most" name="most">${[0, 10000, 25000, 50000, 100000].map((n) => `<option value="${n}" ${n === card.most ? "selected" : ""}>${n ? `LKR ${plain(n)}` : "No limit"}</option>`).join("")}</select></div></section></div>`;
      root.addEventListener("change", async (event) => {
        const { name, checked, value } = event.target;
        if (name === "gambling" && !checked && !(await askSure("Turn off the gambling block?", "The 48 hours give you time to change your mind. This demo turns it off straight away.", "Turn off"))) { event.target.checked = true; return; }
        card[name] = name === "most" ? Number(value) : checked;
        store.save();
        toast("Card controls saved");
      });
    }
  },
  advance: {
    name: "Cash advance",
    render: (root) => inUse() ? flow(root, {
      intro: "Move money from your card limit into an account. Interest usually starts the same day.",
      code: true, again: "Take another", action: (v) => `Move LKR ${plain(toNumber(v.amount))}`,
      warn: "Cash advances cost more than card purchases. Check the fee and rate with the bank first.",
      fields: [{ name: "amount", label: "Amount", type: "amount", quick: [10000, 25000, 50000], hint: () => `Up to LKR ${plain(Math.min(card.cash, card.available))}` }, { name: "to", label: "Move to", type: "accounts" }],
      check: (v) => ({ amount: db.safety.frozen ? FROZEN : card.frozen ? "Unfreeze your card first." : toNumber(v.amount) > Math.min(card.cash, card.available) ? `You can take up to LKR ${plain(Math.min(card.cash, card.available))}.` : "" }),
      slip: (v) => ({ label: "Cash advance", amount: toNumber(v.amount), from: v.to, rows: [["From", card.name, mask(card.number)], ["To", accountById(v.to).name], ["Card limit left", card.available - toNumber(v.amount)]] }),
      submit: (v) => {
        const amount = toNumber(v.amount);
        credit({ to: v.to, amount, name: "Cash advance", kind: "Cash advance" });
        card.available = cents(card.available - amount);
        card.cash = cents(card.cash - amount);
        db.cardTx.unshift({ date: today(), name: "Cash advance", category: "Cash", amount, billed: false });
        return { title: "Money moved", text: "This was a demo advance. No real money moved.", ref: makeRef("ADV") };
      }
    }) : blockedNote(root)
  },
  statement: { name: "Request a statement", render: (root) => flow(root, { action: "Request statement", again: "Request another", fields: [{ name: "start", label: "From", type: "date", max: () => today() }, { name: "end", label: "To", type: "date", value: today, max: () => today() }, { name: "way", label: "Send it by", type: "segment", value: "Email", options: ["Email", "Post", "Collect at branch"] }], check: (v) => ({ end: v.start && v.end < v.start ? "Choose a date after the start." : "" }), submit: (v) => ({ title: "Statement requested", text: "You can follow it under Your requests.", ref: recordRequest("Card statement", `${showDay(v.start)} to ${showDay(v.end)}, ${v.way.toLowerCase()}`) }) }) },
  lost: { name: "Lost or stolen card", render: (root) => inUse() ? flow(root, { intro: 'Not sure it’s gone? <a class="link" href="#card">Freeze it</a> instead, and unfreeze it if it turns up.', code: true, action: "Block this card", warn: "Blocking can’t be undone. The card stops working straight away.", fields: [{ name: "why", label: "What happened?", type: "segment", value: "Lost", options: ["Lost", "Stolen", "Damaged"] }, { name: "last", label: "When did you last have it?", type: "date", value: today, max: () => today() }, { name: "where", label: "Send the new card to", type: "select", first: false, value: "My home address", options: ["My home address", "My branch"] }, { name: "odd", label: "I see payments I didn’t make", type: "check" }], rows: (v) => [["Payments you didn’t make", v.odd ? "Yes, please review" : "None reported"]], submit: (v) => { card.blocked = true; card.frozen = false; return { title: "Card blocked", text: v.odd ? "For payments you didn’t make, also call 011 2 00 88 88." : "Your replacement has been requested.", ref: recordRequest("Replacement card", `${v.why}, send to ${v.where.toLowerCase()}`) }; } }) : blockedNote(root) }
});
