const lastSalary = () => db.activity.find((item) => item.kind === "Salary");
const monthsAfter = (date, count) => {
  const day = new Date(`${date}T00:00`);
  const last = new Date(day.getFullYear(), day.getMonth() + count + 1, 0).getDate();
  return isoDay(new Date(day.getFullYear(), day.getMonth() + count, Math.min(day.getDate(), last)));
};
const weeksAfter = (date, count) => {
  const day = new Date(`${date}T00:00`);
  day.setDate(day.getDate() + count * 7);
  return isoDay(day);
};
const nextPayday = () => {
  let count = 0;
  while (monthsAfter(lastSalary().date, count) <= today()) count += 1;
  return monthsAfter(lastSalary().date, count);
};
const daysUntil = (date) => Math.max(1, Math.round((new Date(`${date}T00:00`) - new Date(`${today()}T00:00`)) / 86400000));
const pocketDays = (end) => {
  const days = [];
  const after = db.pocket.every === "Every week" ? weeksAfter : monthsAfter;
  for (let count = 0; db.pocket.on && after(db.pocket.next, count) < end; count += 1) days.push(after(db.pocket.next, count));
  return days;
};
const coming = () => {
  const end = nextPayday();
  const all = [...db.standing.filter((item) => item.status === "Active").map((item) => ({ name: item.name, kind: "Standing order", date: item.next, amount: item.amount })), ...db.billers.filter((item) => item.due).map((item) => ({ name: item.nick, kind: "Bill due", date: item.dueDate, amount: item.due })), ...db.transfers.filter((item) => item.status === "Scheduled" && item.kind !== "own").map((item) => ({ name: item.to, kind: "Scheduled transfer", date: item.date, amount: item.amount })), ...(db.card.owed ? [{ name: "Visa Gold payment", kind: "Card bill", date: db.card.due, amount: db.card.owed }] : []), ...pocketDays(end).map((date) => ({ name: "Pocket money", kind: "Savings", date, amount: db.pocket.amount }))];
  return all.filter((item) => item.date < end).sort((a, b) => a.date.localeCompare(b.date));
};
const inAccounts = () => payers().reduce((sum, account) => sum + account.balance, 0);
const forecast = () => {
  let left = inAccounts();
  const start = left;
  const items = coming().map((item) => { left = cents(left - item.amount); return { ...item, left }; });
  return { start, items, left, end: nextPayday() };
};
const spentOn = (names) => db.cardTx.filter((item) => names.includes(item.category)).reduce((sum, item) => sum + item.amount, 0);
const lastMonth = (sign) => db.activity.filter((item) => item.date > isoDay(daysFromNow(-30)) && item.kind !== "Own transfer" && Math.sign(item.amount) === sign).reduce((sum, item) => sum + Math.abs(item.amount), 0);

const lineChart = ({ start, items, left, end }) => {
  const span = daysUntil(end);
  const low = Math.min(0, left);
  const x = (date) => Math.max(0, (new Date(`${date}T00:00`) - new Date(`${today()}T00:00`)) / 86400000) / span * 100;
  const y = (value) => 6 + (1 - (value - low) / (start - low || 1)) * 88;
  const line = `M0 ${y(start)}${items.map((item) => `H${x(item.date)}V${y(item.left)}`).join("")}H100`;
  return `<div class="run" role="img" aria-label="Your balance going down as each payment leaves. The table below lists them all."><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${line}V100H0Z" fill="var(--red-wash)"/><path d="${line}" fill="none" stroke="var(--red)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>${items.map((item) => `<i style="left:${x(item.date)}%;top:${y(item.left)}%" title="${esc(item.name)}"></i>`).join("")}</div><div class="row-between small muted"><span>Today</span><span>${showDay(end)}</span></div>`;
};

const SHARES = [0, 10, 20, 30, 40, 50, 60].map((n) => [String(n), `${n}%`]);
const sorted = (v) => {
  const pay = lastSalary().amount;
  const bills = cents(pay * v.bills / 100);
  const saving = cents(pay * v.saving / 100);
  return { bills, saving, rest: cents(pay - bills - saving) };
};
const sortBar = (v) => {
  const parts = sorted(v);
  const list = [["Bills", parts.bills, "#7d0a10"], ["Savings", parts.saving, "#e31e26"], ["To spend", Math.max(0, parts.rest), "#f0777b"]];
  return `<div class="flow"><h3 class="muted">Your last salary</h3><strong>${money(lastSalary().amount)}</strong><div class="bar" aria-hidden="true">${list.map(([name, value, color]) => `<i style="flex:${value};background:${color}" title="${name}"></i>`).join("")}</div><ul class="bar-list">${list.map(([name, value, color]) => `<li><i class="key" style="background:${color}"></i>${name}<b>${money(value)}</b></li>`).join("")}</ul></div>`;
};

const story = () => {
  const months = [...YEAR_MONEY, [lastMonth(1), lastMonth(-1)]];
  const monthName = (i) => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth() - (months.length - 1 - i), 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" }); };
  const into = months.reduce((sum, [a]) => sum + a, 0);
  const out = months.reduce((sum, [, b]) => sum + b, 0);
  const best = months.reduce((top, [a, b], i) => a - b > months[top][0] - months[top][1] ? i : top, 0);
  const kinds = Object.entries(db.cardTx.reduce((sum, item) => ({ ...sum, [item.category]: (sum[item.category] || 0) + item.amount }), {})).sort((a, b) => b[1] - a[1])[0];
  const people = Object.entries(db.transfers.filter((item) => item.kind !== "own" && item.status === "Sent").reduce((sum, item) => ({ ...sum, [item.to]: (sum[item.to] || 0) + item.amount }), {})).sort((a, b) => b[1] - a[1])[0];
  const goals = db.goals.reduce((sum, goal) => sum + goal.saved, 0);
  return [["mesh", "Your year in money", "12 months", "The big moments, one card at a time."], ["mesh-dusk", "Money that came in", money(into), "Mostly your salary, plus a little interest."], ["mesh-rose", "What you kept", money(into - out), `That’s ${pct(into - out, into)}% of everything that came in.`], ["mesh-ink", "Your best month", monthName(best), "You kept more in this month than in any other."], ["mesh", "Most of your card went on", kinds[0], "It was your biggest kind of spending lately."], ["mesh-dusk", "You sent the most to", people ? esc(people[0]) : "No one yet", "Your most paid person lately."], ["mesh-rose", "Set aside for goals", money(goals), "Keep going. Small amounts add up."]];
};

const monthly = () => db.subs.filter((item) => item.on).reduce((sum, item) => sum + item.amount, 0);
const nextBill = () => db.billers.filter((item) => item.due).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
const ANSWERS = [
  { ask: "How much do I have?", words: ["balance", "do i have", "have i got", "ශේෂ", "තියෙ", "තිබේද", "இருப்பு", "எவ்வளவு உள்ளது"], say: () => `You have LKR ${plain(inAccounts())} ready to spend.`, link: ["See balances", "accounts.html#balances"] },
  { ask: "How much did I spend on food?", words: ["food", "grocer", "eat", "restaurant", "කෑම", "ආහාර", "உணவு"], say: () => `You spent LKR ${plain(spentOn(["Groceries", "Eating out"]))} on food with your card lately.`, link: ["See spending", "cards.html#spending"] },
  { ask: "What’s my next bill?", words: ["bill", "due", "බිල", "பில்"], say: () => nextBill() ? `${esc(nextBill().nick)} is next: LKR ${plain(nextBill().due)}, due ${showDay(nextBill().dueDate)}.` : "No saved bills are due.", link: ["Pay bills", "bills.html#bulk"] },
  { ask: "What will be left on payday?", words: ["payday", "left", "forecast", "salary", "වැටුප්", "சம்பள"], say: () => `About LKR ${plain(forecast().left)}, after everything we know about.`, link: ["See the forecast", "planning.html#forecast"] },
  { ask: "What do my subscriptions cost?", words: ["subscription", "දායක", "சந்தா"], say: () => `Your subscriptions cost LKR ${plain(monthly())} a month.`, link: ["See subscriptions", "cards.html#subscriptions"] },
  { ask: "How much have I saved?", words: ["save", "saving", "goal", "ඉතිරි", "சேமி"], say: () => `You’ve set aside LKR ${plain(db.goals.reduce((sum, goal) => sum + goal.saved, 0))} for goals.`, link: ["See goals", "savings.html#goals"] },
  { ask: "What do I owe on my card?", words: ["card", "owe", "credit", "කාඩ්", "அட்டை"], say: () => db.card.owed ? `You owe LKR ${plain(db.card.owed)}, due ${showDay(db.card.due)}.` : "Your card bill is paid.", link: ["Pay card bill", "cards.html#pay"] }
];

const again = runViews({
  forecast: {
    name: "Bill forecast",
    render: (root) => {
      const plan = forecast();
      root.innerHTML = `<section class="panel"><div class="stats"><div class="stat"><p class="small muted">Ready to spend now</p><strong>${money(plan.start)}</strong></div><div class="stat"><p class="small muted">Still to go out</p><strong>${money(plan.start - plan.left)}</strong></div><div class="stat"><p class="small muted">Left on payday</p><strong>${money(plan.left)}</strong></div><div class="stat"><p class="small muted">Safe to spend each day</p><strong>${money(Math.max(0, plan.left / daysUntil(plan.end)))}</strong></div></div>${plan.left < 0 ? note("You could run short before payday. Move some money or pay a bill later.", true) : ""}${lineChart(plan)}</section> <section class="panel" style="margin-top:16px"><h2 style="margin-bottom:10px">Before your next salary</h2>${table(["What", "Kind", "Date", "Amount#", "Left after#~"], plan.items.map((item) => [esc(item.name), item.kind, showDay(item.date), money(item.amount), money(item.left)]), ["Nothing coming up", "No payments are due before payday."])}</section>`;
    }
  },
  payday: {
    name: "Payday sorter",
    render: (root) => flow(root, {
      intro: "Split your salary the day it arrives, so bills and savings come first.",
      review: false, code: true, action: "Save the split", again: "Change the split",
      extra: db.sorter && { name: "Turn it off", run: () => { db.sorter = null; store.save(); again(); toast("Payday sorter is off"); } },
      fields: [{ name: "bills", label: "For bills, into Household savings", type: "select", first: false, value: () => String(db.sorter?.bills ?? 30), options: SHARES }, { name: "saving", label: "For savings", type: "select", first: false, value: () => String(db.sorter?.saving ?? 20), options: SHARES }, { name: "goal", label: "Savings goal", type: "select", full: true, first: false, show: () => db.goals.length > 0, value: () => db.sorter?.goal || db.goals[0]?.id || "", options: () => db.goals.map((goal) => [goal.id, goal.name]) }, { type: "html", html: sortBar }, { name: "now", label: "Sort my last salary now too", type: "check" }],
      check: (v) => ({ saving: Number(v.bills) + Number(v.saving) > 100 ? "The two shares can’t pass 100%." : Number(v.saving) && !db.goals.length ? "Create a savings goal first." : "", now: v.now ? shortBy("salary", sorted(v).bills + sorted(v).saving) : "" }),
      submit: (v) => {
        const parts = sorted(v);
        const goal = db.goals.find((item) => item.id === v.goal);
        db.sorter = { bills: Number(v.bills), saving: Number(v.saving), goal: v.goal };
        if (v.now && parts.bills) { debit({ from: "salary", amount: parts.bills, name: "Household savings", kind: "Own transfer" }); credit({ to: "house", amount: parts.bills, name: "Salary savings", kind: "Own transfer" }); }
        if (v.now && parts.saving && goal) { debit({ from: "salary", amount: parts.saving, name: `${goal.name} goal`, kind: "Own transfer" }); goal.saved = cents(goal.saved + parts.saving); }
        return { title: v.now ? "Salary sorted" : "Split saved", text: "Your next salary will be split the same way." };
      }
    })
  },
  year: {
    name: "Year in review",
    render: (root) => {
      const cards = story();
      let at = 0;
      const paint = () => {
        const [mesh, title, big, text] = cards[at];
        root.innerHTML = `<div class="story mesh ${mesh === "mesh" ? "" : mesh}">${RIBBON}<div class="story-dots" role="img" aria-label="Card ${at + 1} of ${cards.length}">${cards.map((_, i) => `<i class="${i <= at ? "is-on" : ""}"></i>`).join("")}</div><div class="story-text" aria-live="polite"><p>${title}</p><h2>${big}</h2><p>${text}</p></div><div class="actions"><button class="btn" type="button" data-turn="-1" ${at ? "" : "disabled"}>Back</button><button class="btn" type="button" data-turn="1">${at === cards.length - 1 ? "See it again" : "Next"}</button></div></div>`;
      };
      root.addEventListener("click", (event) => {
        const turn = event.target.closest("[data-turn]")?.dataset.turn;
        if (!turn) return;
        at = (at + Number(turn)) % cards.length;
        paint();
        ($(`[data-turn="${turn}"]:not(:disabled)`, root) || $('[data-turn="1"]', root)).focus();
      });
      paint();
    }
  },
  ask: {
    name: "Ask your bank",
    render: (root) => {
      root.innerHTML = `<section class="panel narrow"><div class="chat" id="chat" aria-live="polite"><p class="bubble">Ask about your money, or choose a question below.</p></div><form class="chat-form" style="margin-top:14px" novalidate autocomplete="off"><input class="input" name="question" maxlength="120" aria-label="Your question" placeholder="Type a question"><button class="btn btn-primary" type="submit">Ask</button></form><div class="quick" style="margin:16px 0">${ANSWERS.map((item, i) => `<button class="btn btn-small" type="button" data-ask="${i}">${item.ask}</button>`).join("")}</div><p class="small muted" style="margin-top:12px">This demo matches a few set questions. It isn’t AI, and nothing you type is sent anywhere.</p></section>`;
      const chat = $("#chat", root);
      const reply = (question, item, typed) => {
        chat.insertAdjacentHTML("beforeend", `<p class="bubble is-you" ${typed ? "data-lang-skip" : ""}>${esc(question)}</p>${item ? `<div class="bubble"><p class="money">${item.say()}</p><a class="link small" href="${item.link[1]}">${item.link[0]}</a></div>` : '<p class="bubble">I can’t answer that one yet. Try one of the questions below.</p>'}`);
        chat.scrollTop = chat.scrollHeight;
      };
      root.addEventListener("click", (event) => { const button = event.target.closest("[data-ask]"); if (button) reply(ANSWERS[button.dataset.ask].ask, ANSWERS[button.dataset.ask]); });
      $("form", root).addEventListener("submit", (event) => {
        event.preventDefault();
        const box = event.target.question;
        const text = box.value.trim().toLowerCase();
        if (!text) return;
        const score = (item) => item.words.filter((word) => text.includes(word)).length;
        const best = [...ANSWERS].sort((a, b) => score(b) - score(a))[0];
        reply(box.value.trim(), score(best) ? best : null, true);
        box.value = "";
      });
    }
  }
});
