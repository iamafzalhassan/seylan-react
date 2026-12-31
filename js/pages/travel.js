const rateOf = (code) => { const [, name, buy, sell] = FX.find(([id]) => id === code); return { name, buy, sell }; };
const walletOf = (code) => db.wallets.find((wallet) => wallet.code === code);
const foreign = (code, amount) => money(amount, `${code} `);
const PLACES = [{ name: "India", code: "INR", help: "112", zone: "Asia/Kolkata" }, { name: "United Arab Emirates", code: "AED", help: "999", zone: "Asia/Dubai" }, { name: "United Kingdom", code: "GBP", help: "999", zone: "Europe/London" }, { name: "Australia", code: "AUD", help: "000", zone: "Australia/Sydney" }, { name: "Japan", code: "JPY", help: "110", zone: "Asia/Tokyo" }, { name: "France", code: "EUR", help: "112", zone: "Europe/Paris" }, { name: "United States", code: "USD", help: "911", zone: "America/New_York" }];
const WALLET_MESHES = ["mesh-ink", "mesh-dusk", "mesh-rose", ""];
const swap = (v) => { const rate = rateOf(v.code); const used = v.way === "buy" ? rate.sell : rate.buy; return { rate: used, other: cents(toNumber(v.amount) / used) }; };
const tripDays = (trip) => Math.round((new Date(`${trip.end}T00:00`) - new Date(`${trip.start}T00:00`)) / 86400000) + 1;

const again = runViews({
  wallets: {
    name: "Currency wallets",
    actions: () => `<a class="btn btn-primary" href="#exchange">Exchange money</a>`,
    render: (root) => {
      const worth = db.wallets.reduce((sum, wallet) => sum + wallet.balance * rateOf(wallet.code).buy, 0);
      root.innerHTML = `<section class="panel"><p class="muted">Worth about</p><p class="balance" style="margin-bottom:18px">${money(worth)}</p><div class="cards">${db.wallets.map((wallet, i) => `<div class="acct mesh ${WALLET_MESHES[i % WALLET_MESHES.length]}">${RIBBON}<div><p class="acct-name">${rateOf(wallet.code).name}</p><p class="acct-num">${wallet.code}</p></div><div><p class="acct-bal">${foreign(wallet.code, wallet.balance)}</p><p class="acct-sub">About ${money(wallet.balance * rateOf(wallet.code).buy)}</p></div></div>`).join("")}</div></section><section class="panel" style="margin-top:16px"><h2 style="margin-bottom:10px">Exchanges</h2>${table(["Exchange", "Date", "Rate~", "Amount#"], db.exchanges.map((item) => [item.way === "buy" ? `Bought ${item.code}` : `Sold ${item.code}`, showDay(item.date), item.rate.toFixed(2), foreign(item.code, item.other)]), ["No exchanges yet", "Money you change will show up here."])}</section><div style="margin-top:16px">${note("Sample rates for the design, not today’s real ones.")}</div>`;
    }
  },
  exchange: {
    name: "Exchange money",
    render: (root) => flow(root, {
      code: true, again: "Exchange more", action: "Exchange now",
      fields: [{ name: "way", label: "What would you like to do?", type: "segment", value: "buy", options: [["buy", "Buy currency"], ["sell", "Change it back"]] }, { name: "code", label: "Currency", type: "select", full: true, first: false, value: "USD", options: (v) => FX.filter(([code]) => v.way === "buy" || walletOf(code)?.balance).map(([code, name]) => [code, `${name}, ${code}`]) }, { name: "amount", label: "Amount in rupees", type: "amount", quick: [5000, 10000, 25000] }, { name: "account", label: "Rupee account", type: "accounts", value: "salary", options: () => payers() }],
      change: (name, v) => { if (v.way === "sell" && !walletOf(v.code)?.balance) v.code = db.wallets.find((wallet) => wallet.balance)?.code || ""; if (v.way === "buy" && !v.code) v.code = "USD"; },
      check: (v) => ({ amount: v.code && !swap(v).other ? "Enter a larger amount." : v.way === "buy" ? shortBy(v.account, toNumber(v.amount)) : v.code && swap(v).other > walletOf(v.code).balance ? `You have ${v.code} ${plain(walletOf(v.code).balance)} to change.` : "" }),
      rows: (v) => [["Rate", swap(v).rate.toFixed(2)], [v.way === "buy" ? "You get" : "You give", `${v.code} ${plain(swap(v).other)}`]],
      slip: (v) => ({ label: v.way === "buy" ? "Spending" : "Getting back", amount: toNumber(v.amount), from: v.account, rows: v.code ? [[v.way === "buy" ? "You get" : "You give", `${v.code} ${plain(swap(v).other)}`], ["Rate", swap(v).rate.toFixed(2)], [v.way === "buy" ? "From" : "To", accountById(v.account)?.name]] : [] }),
      submit: (v) => {
        const { rate, other } = swap(v);
        const amount = toNumber(v.amount);
        const buying = v.way === "buy";
        if (buying && !walletOf(v.code)) db.wallets.push({ code: v.code, balance: 0 });
        if (buying) debit({ from: v.account, amount, name: `${v.code} wallet`, kind: "Currency exchange" });
        else credit({ to: v.account, amount, name: `${v.code} wallet`, kind: "Currency exchange" });
        const wallet = walletOf(v.code);
        wallet.balance = cents(wallet.balance + (buying ? other : -other));
        db.exchanges.unshift({ date: today(), code: v.code, way: v.way, rate, other });
        return { title: "Money exchanged", text: `Your wallet now has ${v.code} ${plain(wallet.balance)}.` };
      }
    })
  },
  trip: {
    name: "Travel mode",
    render: (root) => {
      const { trip } = db;
      if (!trip) {
        flow(root, { intro: "Tell us where you’re going. We’ll get your card ready and help you keep to a budget.", review: false, action: "Start travel mode", again: "See my trip", fields: [{ name: "place", label: "Where to?", type: "select", full: true, options: PLACES.map((place) => place.name) }, { name: "start", label: "Leaving on", type: "date", min: () => today() }, { name: "end", label: "Back on", type: "date", min: () => today() }, { name: "amount", label: "Trip budget", type: "amount", quick: [50000, 100000, 250000] }, { name: "card", label: "Let my card work abroad while I’m away", type: "check", value: true }], check: (v) => ({ end: v.end && v.end < v.start ? "Choose a date after you leave." : "" }), submit: (v) => { db.trip = { place: v.place, start: v.start, end: v.end, budget: toNumber(v.amount), spent: [], was: db.card.overseas }; if (v.card) db.card.overseas = true; return { title: "Travel mode is on", text: "Have a good trip. Your card is ready." }; } });
        root.addEventListener("click", (event) => { if (event.target.closest("[data-again]")) again(); });
        return;
      }
      const place = PLACES.find((item) => item.name === trip.place);
      const { sell, name } = rateOf(place.code);
      const paint = () => {
        const spent = trip.spent.reduce((sum, item) => sum + item.amount, 0);
        const left = trip.budget - spent;
        root.innerHTML = `<div class="split"><div class="stackup"><section class="panel"><p class="muted">Left to spend</p><p class="balance">${money(Math.max(0, left))}</p>${meter(pct(spent, trip.budget), `${pct(spent, trip.budget)}% of budget used`)}<p class="small muted">${money(spent)} used of ${money(trip.budget)}</p>${left < 0 ? note("You’ve passed your trip budget.", true) : ""}<div class="form-actions" style="margin-top:16px"><button class="btn btn-primary" type="button" data-spend>Add spending</button><button class="btn" type="button" data-finish>End trip</button></div></section><section class="panel"><h2 style="margin-bottom:10px">Trip spending</h2>${table(["What", "Date", "Amount#"], trip.spent.map((item) => [esc(item.name), showDay(item.date), money(item.amount)]), ["Nothing spent yet", "Add what you pay to see how the budget is going."])}</section></div><aside class="stackup"><section class="acct mesh mesh-dusk">${RIBBON}<div><p class="acct-name">${trip.place}</p><p class="acct-num">${showDay(trip.start)}</p></div><div><p class="acct-bal">${tripDays(trip)} days</p><p class="acct-sub">${money(trip.budget / tripDays(trip))} a day</p></div></section><section class="panel"><h2 style="margin-bottom:6px">Good to know</h2><dl class="facts">${factRows([["Currency", name], ["Time there now", new Date().toLocaleTimeString("en-GB", { timeZone: place.zone, hour: "2-digit", minute: "2-digit" })], ["Emergency number", place.help], ["Card abroad", db.card.overseas ? "Ready" : "Off"]])}</dl></section><section class="panel"><h2 style="margin-bottom:6px">Quick prices</h2><dl class="facts">${factRows([10, 50, 100, 500].map((n) => [`${place.code} ${n}`, n * sell]))}</dl></section></aside></div>`;
      };
      root.addEventListener("click", async (event) => {
        if (event.target.closest("[data-spend]")) askForm({ title: "Add spending", fields: [{ name: "name", label: "What was it for?", placeholder: "For example, Lunch" }, { name: "amount", label: "Amount, in LKR", amount: true }], yes: "Add", check: (v) => ({ name: v.name ? "" : "Say what it was for." }), save: (v) => { trip.spent.unshift({ date: today(), name: v.name, amount: v.amount }); paint(); toast("Spending added"); } });
        if (!event.target.closest("[data-finish]") || !(await askSure("End this trip?", "Your card goes back to how it was before you left.", "End trip"))) return;
        db.card.overseas = trip.was;
        db.trip = null;
        store.save();
        again();
        toast("Travel mode is off");
      });
      paint();
    }
  }
});
