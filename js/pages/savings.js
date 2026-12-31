const goalById = (id) => db.goals.find((goal) => goal.id === id);
const MESHES = ["", "mesh-rose", "mesh-dusk", "mesh-ink"];
const monthsLeft = (goal) => Math.max(1, Math.ceil((new Date(`${goal.by}T00:00`) - new Date()) / 2629800000));
const child = () => db.accounts.find((account) => account.minor);
const accountOptions = (chosen) => payers().map((account) => `<option value="${account.id}" ${account.id === chosen ? "selected" : ""}>${esc(account.name)}${document.documentElement.classList.contains("hide-money") ? "" : `, LKR ${plain(account.balance)}`}</option>`).join("");
const slot = (name) => `<span class="error" data-error="${name}" role="alert"></span>`;

runViews({
  goals: {
    name: "Savings goals",
    actions: () => `<button class="btn btn-primary" type="button" data-new-goal>${icon("plus", 18)}New goal</button>`,
    render: (root) => {
      const paint = () => {
        const saved = db.goals.reduce((sum, goal) => sum + goal.saved, 0);
        root.innerHTML = `<section class="panel"><p class="muted">Set aside for goals</p><p class="balance" style="margin-bottom:18px">${money(saved)}</p>${db.goals.length ? `<div class="goals">${db.goals.map((goal) => {
          const done = goal.saved >= goal.target;
          return `<article class="goal"><div class="goal-top mesh ${goal.mesh}">${RIBBON}<h2>${esc(goal.name)}</h2><p class="slip-amt">${pct(goal.saved, goal.target)}%</p></div><div class="goal-body"><p><strong>${money(goal.saved)}</strong> <span class="muted">of ${money(goal.target)}</span></p>${meter(pct(goal.saved, goal.target), `${pct(goal.saved, goal.target)}% saved`)}<p class="small muted">${done ? "Goal reached" : `${money((goal.target - goal.saved) / monthsLeft(goal))} a month until ${showDay(goal.by)}`}</p><div class="actions"><button class="btn btn-small" type="button" data-move-goal="in" data-goal="${goal.id}">Add money</button><button class="btn btn-small" type="button" data-move-goal="out" data-goal="${goal.id}">Take out</button><button class="btn btn-small" type="button" data-close-goal="${goal.id}" aria-label="Close ${esc(goal.name)}">Close</button></div></div></article>`;
        }).join("")}</div>` : emptyState("No goals yet", "Start one for Avurudu, a wedding or school fees.")}</section>`;
      };
      const newGoal = () => {
        const box = askDialog(`<h2>New goal</h2><form novalidate autocomplete="off"><div class="field"><label for="g-name">Goal name</label><input class="input" id="g-name" name="name" maxlength="30" placeholder="For example, Wedding">${slot("name")}</div><div class="quick">${["Avurudu", "Wedding", "School fees", "Travel", "Emergencies"].map((name) => `<button class="btn btn-small" type="button" data-idea="${name}">${name}</button>`).join("")}</div><div class="field"><label for="g-target">Target, in LKR</label><input class="input" id="g-target" name="target" inputmode="decimal">${slot("target")}</div><div class="field"><label for="g-by">Finish by</label><input class="input" id="g-by" name="by" type="date" min="${isoDay(daysFromNow(30))}">${slot("by")}</div><div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">Create goal</button></div></form>`);
        box.addEventListener("click", (event) => { const idea = event.target.closest("[data-idea]"); if (idea) { $("#g-name", box).value = idea.dataset.idea; setError($("form", box), "name", ""); } });
        box.addEventListener("submit", async (event) => {
          event.preventDefault();
          const v = Object.fromEntries(new FormData(event.target));
          if (showErrors(event.target, { name: v.name.trim() ? "" : "Enter a goal name.", target: toNumber(v.target) > 0 ? "" : "Enter an amount above zero.", by: v.by >= isoDay(daysFromNow(30)) ? "" : "Choose a date at least 30 days away." })) return;
          if (!(await busy(event))) return;
          db.goals.push({ id: `o${Date.now()}`, name: v.name.trim(), target: toNumber(v.target), saved: 0, by: v.by, mesh: MESHES[db.goals.length % MESHES.length] });
          store.save();
          box.close();
          paint();
          toast("Goal created");
        });
      };
      const moveMoney = (goal, way) => {
        const adding = way === "in";
        const box = askDialog(`<h2>${adding ? "Add to" : "Take from"} ${esc(goal.name)}</h2><form novalidate autocomplete="off"><div class="field"><label for="g-amount">Amount, in LKR</label><input class="input" id="g-amount" name="amount" inputmode="decimal">${slot("amount")}</div><div class="field"><label for="g-account">${adding ? "Take it from" : "Put it in"}</label><select class="input" id="g-account" name="account">${accountOptions("salary")}</select></div><div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">${adding ? "Add money" : "Take out"}</button></div></form>`);
        box.addEventListener("submit", async (event) => {
          event.preventDefault();
          const amount = toNumber($("#g-amount", box).value);
          const account = $("#g-account", box).value;
          const most = adding ? accountById(account).balance : goal.saved;
          if (showErrors(event.target, { amount: adding && db.safety.frozen ? FROZEN : !(amount > 0) ? "Enter an amount above zero." : amount > most ? `You can move up to LKR ${plain(most)}.` : "" })) return;
          if (!(await busy(event))) return;
          if (adding) debit({ from: account, amount, name: `${goal.name} goal`, kind: "Own transfer" });
          else credit({ to: account, amount, name: `${goal.name} goal`, kind: "Own transfer" });
          goal.saved = cents(goal.saved + (adding ? amount : -amount));
          store.save();
          box.close();
          paint();
          toast(adding ? "Money added" : "Money taken out");
        });
      };
      main.onclick = (event) => { if (event.target.closest("[data-new-goal]")) newGoal(); };
      root.addEventListener("click", async (event) => {
        const move = event.target.closest("[data-move-goal]");
        const shut = event.target.closest("[data-close-goal]");
        if (move) moveMoney(goalById(move.dataset.goal), move.dataset.moveGoal);
        if (!shut) return;
        const goal = goalById(shut.dataset.closeGoal);
        if (!(await askSure(`Close ${esc(goal.name)}?`, goal.saved ? "The money you saved goes back to Salary savings." : "You haven’t saved anything in it yet.", "Close goal"))) return;
        if (goal.saved) credit({ to: "salary", amount: goal.saved, name: `${goal.name} goal`, kind: "Own transfer" });
        db.goals = db.goals.filter((item) => item !== goal);
        [db.roundups, db.sorter].filter((plan) => plan?.goal === goal.id).forEach((plan) => { plan.goal = db.goals[0]?.id || ""; });
        store.save();
        paint();
        toast("Goal closed");
      });
      paint();
    }
  },
  pocket: {
    name: "Pocket money",
    render: (root) => {
      const give = (amount, name) => {
        if (db.safety.frozen) { toast(FROZEN); return false; }
        if (accountById(db.pocket.from).balance < amount) { toast(`There isn’t enough in ${accountById(db.pocket.from).name}`); return false; }
        debit({ from: db.pocket.from, amount, name, kind: "Own transfer" });
        credit({ to: child().id, amount, name, kind: "Own transfer" });
        store.save();
        return true;
      };
      const paint = () => {
        const plan = db.pocket;
        root.innerHTML = `<div class="split"><div class="stackup"><section class="panel"><div class="panel-head" style="margin-bottom:4px"><h2>Regular pocket money</h2><button class="btn btn-small" type="button" data-edit-pocket>Change</button></div>${toggleRow("on", plan.on ? "On" : "Paused", plan.on ? `Next one goes out ${showDay(plan.next)}.` : "Nothing goes out until you turn it on.", plan.on)}<dl class="facts">${factRows([["Amount", plan.amount], ["How often", plan.every], ["From", accountById(plan.from).name]])}</dl><div class="form-actions" style="margin-top:14px"><button class="btn" type="button" data-give>Send one now</button></div></section> <section class="panel"><div class="panel-head" style="margin-bottom:4px"><h2>Earn a little extra</h2><button class="btn btn-small" type="button" data-new-task>${icon("plus", 17)}Add a task</button></div>${db.tasks.map((task) => `<div class="list-row"><div><p>${esc(task.name)}</p><p class="small muted">${money(task.amount)}</p></div><div class="actions" style="width:auto"><button class="btn btn-small" type="button" data-done-task="${task.id}">Done, pay it</button><button class="icon-btn" type="button" data-drop-task="${task.id}" aria-label="Remove ${esc(task.name)}">${icon("close", 17)}</button></div></div>`).join("") || emptyState("No tasks", "Add one and pay it when it’s done.")}</section></div> <aside class="stackup"><section class="acct mesh ${child().mesh}">${RIBBON}<div><p class="acct-name">${esc(child().name)}</p><p class="acct-num">${mask(child().number)}</p></div><div><p class="acct-bal">${money(child().balance)}</p><p class="acct-sub">Available now</p></div></section>${note("Money sent to a child’s account can’t be moved back.", true)}</aside></div>`;
      };
      const editPocket = () => {
        const box = askDialog(`<h2>Pocket money</h2><form novalidate autocomplete="off"><div class="field"><label for="k-amount">Amount, in LKR</label><input class="input" id="k-amount" name="amount" inputmode="decimal" value="${plain(db.pocket.amount)}">${slot("amount")}</div><div class="field"><label for="k-every">How often</label><select class="input" id="k-every" name="every">${["Every week", "Every month"].map((item) => `<option value="${item}" ${item === db.pocket.every ? "selected" : ""}>${item}</option>`).join("")}</select></div><div class="field"><label for="k-from">Take it from</label><select class="input" id="k-from" name="from">${accountOptions(db.pocket.from)}</select></div><div class="field"><label for="k-next">Next one on</label><input class="input" id="k-next" name="next" type="date" min="${isoDay(daysFromNow(1))}" value="${db.pocket.next}">${slot("next")}</div><div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">Save changes</button></div></form>`);
        box.addEventListener("submit", async (event) => {
          event.preventDefault();
          const v = Object.fromEntries(new FormData(event.target));
          if (showErrors(event.target, { amount: toNumber(v.amount) > 0 ? "" : "Enter an amount above zero.", next: v.next > today() ? "" : "Choose a date from tomorrow onwards." })) return;
          if (!(await busy(event))) return;
          Object.assign(db.pocket, v, { amount: toNumber(v.amount) });
          store.save();
          box.close();
          paint();
          toast("Changes saved");
        });
      };
      const newTask = () => {
        const box = askDialog(`<h2>Add a task</h2><form novalidate autocomplete="off"><div class="field"><label for="k-task">Task</label><input class="input" id="k-task" name="name" maxlength="50" placeholder="For example, Water the plants">${slot("name")}</div><div class="field"><label for="k-pay">Reward, in LKR</label><input class="input" id="k-pay" name="amount" inputmode="decimal">${slot("amount")}</div><div class="form-actions"><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit">Add task</button></div></form>`);
        box.addEventListener("submit", async (event) => {
          event.preventDefault();
          const v = Object.fromEntries(new FormData(event.target));
          if (showErrors(event.target, { name: v.name.trim() ? "" : "Enter a task.", amount: toNumber(v.amount) > 0 ? "" : "Enter an amount above zero." })) return;
          if (!(await busy(event))) return;
          db.tasks.push({ id: `k${Date.now()}`, name: v.name.trim(), amount: toNumber(v.amount) });
          store.save();
          box.close();
          paint();
          toast("Task added");
        });
      };
      root.addEventListener("change", (event) => { if (event.target.name !== "on") return; db.pocket.on = event.target.checked; store.save(); paint(); toast(db.pocket.on ? "Pocket money turned on" : "Pocket money paused"); });
      root.addEventListener("click", async (event) => {
        const hit = (name) => event.target.closest(`[data-${name}]`);
        if (hit("edit-pocket")) editPocket();
        if (hit("new-task")) newTask();
        if (hit("give") && await askSure("Send pocket money now?", `LKR ${plain(db.pocket.amount)} goes to ${esc(child().name)}. This can’t be moved back.`, "Send it") && give(db.pocket.amount, "Pocket money")) { paint(); toast("Pocket money sent"); }
        const done = hit("done-task");
        const drop = hit("drop-task");
        const task = db.tasks.find((item) => item.id === (done?.dataset.doneTask || drop?.dataset.dropTask));
        if (!task || (done && !give(task.amount, task.name))) return;
        db.tasks = db.tasks.filter((item) => item !== task);
        store.save();
        paint();
        toast(done ? "Task paid" : "Task removed");
      });
      paint();
    }
  },
  roundups: {
    name: "Round-ups",
    render: (root) => {
      const plan = db.roundups;
      const paint = () => {
        if (!db.goals.length) { root.innerHTML = `<section class="panel narrow">${emptyState("Create a goal first", 'Round-ups need somewhere to go. <a class="link" href="#goals">See savings goals</a>')}</section>`; return; }
        if (!goalById(plan.goal)) plan.goal = db.goals[0].id;
        root.innerHTML = `<div class="split"><div class="stackup"><section class="panel">${toggleRow("on", "Round up my payments", "We round up each bill and QR payment and save the change.", plan.on)}<div class="grid-2" style="margin-top:16px"><div class="field"><label for="r-to">Round up to the next</label><select class="input" id="r-to" name="to">${[10, 50, 100, 500].map((n) => `<option value="${n}" ${n === plan.to ? "selected" : ""}>LKR ${n}</option>`).join("")}</select></div><div class="field"><label for="r-goal">Save it in</label><select class="input" id="r-goal" name="goal">${db.goals.map((goal) => `<option value="${goal.id}" ${goal.id === plan.goal ? "selected" : ""}>${esc(goal.name)}</option>`).join("")}</select></div></div></section><section class="panel"><h2 style="margin-bottom:10px">Latest round-ups</h2>${table(["Payment", "Date", "Saved#"], plan.items.slice(0, 10).map((item) => [esc(item.name), showDay(item.date), money(item.amount)]), ["No round-ups yet", "Turn this on, then pay a bill or a shop."])}</section></div><aside class="stackup"><section class="acct mesh mesh-rose">${RIBBON}<div><p class="acct-name">Saved with round-ups</p><p class="acct-num">${esc(goalById(plan.goal).name)}</p></div><div><p class="acct-bal">${money(plan.total)}</p><p class="acct-sub">Small change adds up</p></div></section><section class="panel"><h2 style="margin-bottom:6px">For example</h2><dl class="facts">${factRows([["You pay", 480], ["We take", Math.ceil(480 / plan.to) * plan.to], ["You save", Math.ceil(480 / plan.to) * plan.to - 480]])}</dl></section></aside></div>`;
      };
      root.addEventListener("change", (event) => {
        const { name, checked, value } = event.target;
        plan[name] = name === "on" ? checked : name === "to" ? Number(value) : value;
        store.save();
        paint();
        $(`[name="${name}"]`, root).focus();
        toast(name !== "on" ? "Changes saved" : checked ? "Round-ups are on" : "Round-ups are off");
      });
      paint();
    }
  },
  shared: {
    name: "Shared pots",
    actions: () => `<button class="btn btn-primary" type="button" data-new-pot>${icon("plus", 18)}New shared pot</button>`,
    render: (root) => {
      const total = (pot) => pot.shares.reduce((sum, share) => sum + share.amount, 0);
      const mine = (pot) => pot.shares.find((share) => share.name === "You");
      const paint = () => {
        root.innerHTML = db.pots.length ? `<div class="pots">${db.pots.map((pot) => `<article class="goal panel-goal"><div class="goal-top mesh ${pot.mesh}">${RIBBON}<h2>${esc(pot.name)}</h2><p class="slip-amt">${pct(total(pot), pot.target)}%</p></div><div class="goal-body"><p><strong>${money(total(pot))}</strong> <span class="muted">of ${money(pot.target)}</span></p>${meter(pct(total(pot), pot.target), `${pct(total(pot), pot.target)}% saved`)}${pot.shares.map((share) => `<div class="list-row"><span class="avatar">${esc(initials(share.name))}</span><div><p>${esc(share.name)}</p></div><span>${money(share.amount)}</span></div>`).join("")}<div class="actions"><button class="btn btn-small btn-primary" type="button" data-pot-in="${pot.id}">Add money</button><button class="btn btn-small" type="button" data-pot-out="${pot.id}">Take out</button><button class="btn btn-small" type="button" data-pot-leave="${pot.id}">Leave</button></div></div></article>`).join("")}</div>` : `<section class="panel">${emptyState("No shared pots", "Save together for a trip, a gift or the house.")}</section>`;
      };
      const newPot = () => askForm({ title: "New shared pot", fields: [{ name: "name", label: "Pot name", placeholder: "For example, Family trip" }, { name: "target", label: "Target, in LKR", amount: true }, { name: "people", label: "Who’s joining?", many: db.people.map((person) => person.name) }], yes: "Create pot", check: (v) => ({ name: v.name ? "" : "Enter a pot name.", people: v.people.length ? "" : "Choose at least one person." }), save: (v) => { db.pots.push({ id: `w${Date.now()}`, name: v.name, target: v.target, mesh: MESHES[db.pots.length % MESHES.length], shares: ["You", ...v.people].map((name) => ({ name, amount: 0 })) }); paint(); toast("Shared pot created"); } });
      const movePot = (pot, adding) => askForm({ title: `${adding ? "Add to" : "Take from"} ${esc(pot.name)}`, text: adding ? "" : "You can only take out what you put in.", fields: [{ name: "amount", label: "Amount, in LKR", amount: true }, { name: "account", label: adding ? "Take it from" : "Put it in", options: payerOptions() }], yes: adding ? "Add money" : "Take out", check: (v) => ({ amount: adding ? shortBy(v.account, v.amount) : v.amount > mine(pot).amount ? `You can move up to LKR ${plain(mine(pot).amount)}.` : "" }), save: (v) => { if (adding) debit({ from: v.account, amount: v.amount, name: pot.name, kind: "Shared pot" }); else credit({ to: v.account, amount: v.amount, name: pot.name, kind: "Shared pot" }); mine(pot).amount = cents(mine(pot).amount + (adding ? v.amount : -v.amount)); paint(); toast(adding ? "Money added" : "Money taken out"); } });
      main.onclick = (event) => { if (event.target.closest("[data-new-pot]")) newPot(); };
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-pot-in], [data-pot-out], [data-pot-leave]");
        if (!button) return;
        const { potIn, potOut, potLeave } = button.dataset;
        const pot = db.pots.find((item) => item.id === (potIn || potOut || potLeave));
        if (!potLeave) { movePot(pot, Boolean(potIn)); return; }
        if (!(await askSure(`Leave ${esc(pot.name)}?`, "Your share goes back to Salary savings. The others keep theirs.", "Leave pot"))) return;
        if (mine(pot).amount) credit({ to: "salary", amount: mine(pot).amount, name: pot.name, kind: "Shared pot" });
        db.pots = db.pots.filter((item) => item !== pot);
        store.save();
        paint();
        toast("You left the pot");
      });
      paint();
    }
  }
});
