const hour = new Date().getHours();
const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
const total = db.accounts.reduce((sum, account) => sum + account.balance, 0);

const recent = db.activity.filter((item) => item.date > isoDay(daysFromNow(-30)) && item.kind !== "Own transfer");
const NAMES = { Transfer: "Transfers", "Bill payment": "Bills and reloads", "Standing order": "Standing orders", "Card payment": "Card payments", Cash: "Cash", Salary: "Salary", Deposit: "Deposits" };
const grouped = (sign, colors) => {
  const totals = {};
  recent.filter((item) => Math.sign(item.amount) === sign).forEach((item) => { const name = NAMES[item.kind] || item.kind; totals[name] = (totals[name] || 0) + Math.abs(item.amount); });
  const ranked = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const kept = ranked.length > colors.length ? [...ranked.slice(0, colors.length - 1), ["Other", ranked.slice(colors.length - 1).reduce((acc, [, value]) => acc + value, 0)]] : ranked;
  return kept.map(([name, value], i) => ({ name, value, color: colors[i] }));
};
const outflow = grouped(-1, ["#7d0a10", "#b5121a", "#e31e26", "#f0777b", "#f6b3b5"]);
const inflow = grouped(1, ["#1c5cab", "#5598e7", "#b7d3f6"]);
const sum = (list) => list.reduce((acc, item) => acc + item.value, 0);

const months = [...YEAR_MONEY];
months.push([sum(inflow), sum(outflow)]);
const monthDate = (i) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() - (months.length - 1 - i), 1); };

const accountCard = (account) => ` <a class="acct mesh ${account.mesh}" href="accounts.html?account=${account.id}#history">${RIBBON} <div><p class="acct-name">${esc(account.name)}</p><p class="acct-num">${mask(account.number)}</p></div> <div><p class="acct-bal">${money(account.balance)}</p><p class="acct-sub">${account.fixed ? "Matures in 7 months" : "Available now"}</p></div> </a>`;

const flowCard = (title, list, note) => ` <div class="flow"> <h3 class="muted">${title}</h3> <strong>${money(sum(list))}</strong> <div class="bar" aria-hidden="true">${list.map((item) => `<i style="flex:${item.value};background:${item.color}" title="${item.name}"></i>`).join("")}</div> <ul class="bar-list">${list.map((item) => `<li><i class="key" style="background:${item.color}"></i>${item.name}<b>${money(item.value)}</b></li>`).join("")}</ul> <p class="small muted" style="margin-top:12px">${note}</p> </div>`;

const upcoming = [...db.transfers.filter((t) => t.status === "Scheduled").map((t) => ({ name: t.to, detail: "Scheduled transfer", date: t.date, amount: t.amount })),...db.standing.filter((s) => s.status === "Active").map((s) => ({ name: s.name, detail: "Standing order", date: s.next, amount: s.amount })),...db.billers.filter((b) => b.due).map((b) => ({ name: b.nick, detail: "Bill due", date: b.dueDate, amount: b.due }))].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);

const SHORTCUTS = SIMPLE ? [["send", "Send money", "transfer.html#send"], ["bill", "Pay a bill", "bills.html#pay"], ["wallet", "Account history", "accounts.html#history"], ["card", "Your card", "cards.html#card"], ["phone", "Is this call real?", "safety.html#call"], ["info", "Help", "services.html#help"]] : [["qr", "Scan to pay", "qr.html#scan"], ["cash", "Get cash", "qr.html#cash"], ["people", "Split a bill", "qr.html#split"], ["bank", "Other banks", "accounts.html#linked"], ["shield", "Government", "bills.html#government"], ["heart", "Give", "bills.html#giving"]];
const NEWS = [["See what’s left on payday", "The bill forecast adds up everything still to come.", "planning.html#forecast"], ["Pay shops by QR", "Scan a LankaQR code, or show your own to get paid.", "qr.html#scan"], ["Set up standing orders online", "Pay rent and other regular bills without a branch visit.", "transfer.html#new-standing"], ["Bank holidays for 2027", "See when payments may take longer.", "services.html#calendar"], ["New to this site?", "Find answers in the help pages.", "services.html#help"]];

main.innerHTML = ` <div class="page-head"> <div><h1>${greeting}, ${db.user.first}</h1><p>Here’s where your money stands today.</p></div> <div class="actions"> <a class="btn btn-primary" href="transfer.html#send">${icon("send", 18)}Send money</a> <a class="btn" href="bills.html#pay">${icon("bill", 18)}Pay a bill</a> </div> </div> <nav class="shortcuts" aria-label="Shortcuts">${SHORTCUTS.map(([name, text, href]) => `<a href="${href}">${icon(name)}<span>${text}</span></a>`).join("")}</nav> <div class="home"> <div> <section class="panel" aria-labelledby="total-title"> <div class="balance-row"> <div><h2 class="muted" id="total-title" style="font-size:15px;font-weight:500;letter-spacing:0">Total balance</h2><p class="balance">${money(total)}</p></div> <div class="legend"><span><i class="key" style="background:var(--blue)"></i>Money in</span><span><i class="key" style="background:var(--red)"></i>Money out</span></div> </div> <div class="chart" id="chart"></div> <details class="table-toggle"><summary>Show these figures as a table</summary> <table style="margin-top:10px"><thead><tr><th>Month</th><th class="num">Money in</th><th class="num">Money out</th></tr></thead><tbody>${months.map(([a, b], i) => `<tr><td>${monthDate(i).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</td><td class="num">${money(a)}</td><td class="num">${money(b)}</td></tr>`).join("")}</tbody></table> </details> </section> <section class="panel" id="accounts" aria-labelledby="accounts-title"> <div class="panel-head"><h2 id="accounts-title">Your accounts</h2><a class="btn btn-small" href="accounts.html#open">${icon("plus", 17)}Open an account</a></div> <div class="cards">${db.accounts.map(accountCard).join("")}</div> </section> <section class="panel" aria-labelledby="flow-title"> <div class="panel-head"><h2 id="flow-title">Last 30 days</h2><a class="link small" href="services.html#budget">Budget</a></div> <div class="flows"> ${flowCard("Money in", inflow, `${Math.round(inflow[0].value / sum(inflow) * 100)}% came from ${inflow[0].name.toLowerCase()}.`)} ${flowCard("Money out", outflow, `${outflow[0].name} took the largest share, at ${Math.round(outflow[0].value / sum(outflow) * 100)}%.`)} </div> </section> <section class="panel" aria-labelledby="activity-title"> <div class="panel-head"><h2 id="activity-title">Recent activity</h2> <div class="segment" id="activity-filter"><button type="button" data-filter="all" aria-pressed="true">All</button><button type="button" data-filter="in" aria-pressed="false">Money in</button><button type="button" data-filter="out" aria-pressed="false">Money out</button></div> </div> <div class="table-wrap"><table class="stack"><thead><tr><th>Details</th><th>Type</th><th>Account</th><th>Date</th><th class="num">Amount</th></tr></thead><tbody id="activity"></tbody></table></div> </section> </div> <div class="home-side"> <section class="panel" aria-labelledby="people-title"> <div class="panel-head"><h2 id="people-title">Send again</h2><a class="link small" href="transfer.html#beneficiaries">See all</a></div> <div class="people">${db.people.slice(0, 4).map((person) => `<a class="person" href="transfer.html?to=${encodeURIComponent(person.id)}#send"><span class="avatar">${esc(initials(person.name))}</span>${esc(person.name.split(" ")[0])}</a>`).join("")}</div> </section> <section class="panel" aria-labelledby="card-title"> <div class="panel-head" style="margin-bottom:8px"><h2 id="card-title">${db.card.name}</h2><span class="muted">${mask(db.card.number)}</span></div> <p class="acct-bal">${money(db.card.available)}</p> <p class="small muted">left of ${money(db.card.limit)} limit${db.card.blocked ? ", card blocked" : db.card.frozen ? ", card frozen" : ""}</p> <div class="meter" role="img" aria-label="${Math.round((1 - db.card.available / db.card.limit) * 100)}% of limit used"><i style="width:${(1 - db.card.available / db.card.limit) * 100}%"></i></div> <p class="small muted">${db.card.owed > 0 ? `${money(db.card.owed)} due ${showDay(db.card.due)}` : "Nothing due"}</p> <a class="btn btn-wide" style="margin-top:16px" href="cards.html#pay">Pay card bill</a> </section> ${db.goals.length ? `<section class="panel" aria-labelledby="goals-title"><div class="panel-head" style="margin-bottom:2px"><h2 id="goals-title">Savings goals</h2><a class="link small" href="savings.html#goals">See all</a></div>${db.goals.slice(0, 2).map((goal) => { const part = Math.min(100, Math.round(goal.saved / goal.target * 100)); return `<div style="padding-top:12px"><div class="row-between"><p>${esc(goal.name)}</p><p class="small muted">${part}%</p></div><div class="meter" style="margin:8px 0 0" role="img" aria-label="${part}% saved"><i style="width:${part}%"></i></div></div>`; }).join("")}</section>` : ""} <section class="panel" aria-labelledby="next-title"> <div class="panel-head" style="margin-bottom:6px"><h2 id="next-title">Coming up</h2></div> ${upcoming.map((item) => `<div class="list-row"><div><p class="truncate">${esc(item.name)}</p><p class="small muted">${item.detail}</p></div><div class="right"><p>${money(item.amount)}</p><p class="small muted">${showDay(item.date)}</p></div></div>`).join("") || '<div class="empty"><h3>Nothing coming up</h3>Bills and planned payments will show up here.</div>'} </section> <section class="panel" aria-labelledby="news-title"> <div class="panel-head" style="margin-bottom:6px"><h2 id="news-title">News</h2></div> ${NEWS.map(([title, text, href]) => `<a class="list-row news" href="${href}"><div><p>${title}</p><p class="small muted">${text}</p></div>${icon("chevron", 18)}</a>`).join("")} </section> </div> </div>`;

const renderActivity = (filter) => {
  const rows = db.activity.filter((item) => filter === "all" || (filter === "in") === (item.amount > 0)).slice(0, 8);
  $("#activity").innerHTML = rows.map((item) => `<tr><td>${esc(item.name)}</td><td>${item.kind}</td><td>${accountById(item.account).name}</td><td>${showDay(item.date)}</td><td class="num ${item.amount > 0 ? "pos" : ""}">${money(Math.abs(item.amount), item.amount > 0 ? "+LKR " : "−LKR ")}</td></tr>`).join("");
};
renderActivity("all");
$("#activity-filter").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  $$("button", event.currentTarget).forEach((other) => other.setAttribute("aria-pressed", other === button));
  renderActivity(button.dataset.filter);
});

const chart = $("#chart");
let activeMonth = months.length - 1;
const drawChart = () => {
  const width = chart.clientWidth;
  const height = width < 520 ? 210 : 250;
  const pad = { left: 8, right: 48, top: 16, bottom: 30 };
  const ceiling = Math.max(300000, Math.ceil(Math.max(...months.flat()) / 100000) * 100000);
  const x = (i) => pad.left + 14 + i * (width - pad.left - pad.right - 28) / (months.length - 1);
  const y = (value) => pad.top + (1 - value / ceiling) * (height - pad.top - pad.bottom);
  const path = (series) => months.map((month, i) => {
    if (!i) return `M${x(0)} ${y(month[series])}`;
    const mid = (x(i - 1) + x(i)) / 2;
    return `C${mid} ${y(months[i - 1][series])} ${mid} ${y(month[series])} ${x(i)} ${y(month[series])}`;
  }).join("");
  const ticks = [0, 1, 2, 3].map((n) => n * ceiling / 3);
  const every = width < 520 ? 2 : 1;
  chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" height="${height}" tabindex="0" role="img" aria-label="Money in and money out over the last 12 months. Use the left and right arrow keys to read each month."> ${ticks.map((tick) => `<line x1="${pad.left}" x2="${width - pad.right}" y1="${y(tick)}" y2="${y(tick)}" stroke="var(--line)"/><text class="money" x="${width}" y="${y(tick) + 4}" text-anchor="end">${tick ? `${Math.round(tick / 1000)}k` : "0"}</text>`).join("")} ${months.map((_, i) => (months.length - 1 - i) % every ? "" : `<text x="${x(i)}" y="${height - 6}" text-anchor="middle">${monthDate(i).toLocaleDateString("en-GB", { month: "short" })}</text>`).join("")} <line id="cross" y1="${pad.top}" y2="${height - pad.bottom}" stroke="var(--line-strong)" visibility="hidden"/> <path d="${path(0)}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linecap="round"/> <path d="${path(1)}" fill="none" stroke="var(--red)" stroke-width="2" stroke-linecap="round"/> <circle id="dot-0" r="5" fill="var(--blue)" stroke="var(--panel)" stroke-width="2"/><circle id="dot-1" r="5" fill="var(--red)" stroke="var(--panel)" stroke-width="2"/> </svg><div class="tip" aria-live="polite" hidden></div>`;
  const svg = $("svg", chart);
  const tip = $(".tip", chart);
  const place = (i) => [0, 1].forEach((series) => { const dot = $(`#dot-${series}`, svg); dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(months[i][series])); });
  const show = (i) => {
    activeMonth = i;
    place(i);
    const cross = $("#cross", svg);
    cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("visibility", "visible");
    tip.hidden = false;
    tip.innerHTML = `<strong>${monthDate(i).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong><div><i class="key" style="background:var(--blue)"></i>In<b>${money(months[i][0])}</b></div><div><i class="key" style="background:var(--red)"></i>Out<b>${money(months[i][1])}</b></div>`;
    const left = x(i) > width / 2 ? x(i) - tip.offsetWidth - 14 : x(i) + 14;
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = `${height - pad.bottom - tip.offsetHeight - 8}px`;
  };
  const hide = () => { tip.hidden = true; $("#cross", svg).setAttribute("visibility", "hidden"); activeMonth = months.length - 1; place(activeMonth); };
  place(activeMonth);
  svg.addEventListener("pointermove", (event) => {
    const at = event.clientX - svg.getBoundingClientRect().left;
    show(months.reduce((best, _, i) => Math.abs(x(i) - at) < Math.abs(x(best) - at) ? i : best, 0));
  });
  svg.addEventListener("pointerleave", hide);
  svg.addEventListener("focus", () => { if (svg.matches(":focus-visible")) show(activeMonth); });
  svg.addEventListener("blur", hide);
  svg.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(Math.min(months.length - 1, Math.max(0, activeMonth + step)));
  });
};
let chartWidth = 0;
new ResizeObserver(() => {
  if (chart.clientWidth === chartWidth) return;
  chartWidth = chart.clientWidth;
  drawChart();
}).observe(chart);

if (location.hash === "#accounts") $("#accounts").scrollIntoView();
