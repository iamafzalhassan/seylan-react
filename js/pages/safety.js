const safety = db.safety;
const AMOUNTS = [10000, 25000, 50000, 100000];

const again = runViews({
  lock: {
    name: "Money lock",
    actions: () => `<button class="btn btn-primary" type="button" data-lock>${icon("lock", 18)}Lock money</button>`,
    render: (root) => {
      const paint = () => {
        root.innerHTML = `<div class="split"><section class="panel"><p class="muted">Locked away</p><p class="balance" style="margin-bottom:14px">${money(db.locks.reduce((sum, item) => sum + item.amount, 0))}</p>${db.locks.map((item) => `<div class="list-row"><div><p>${money(item.amount)}</p><p class="small muted">${accountById(item.account).name}, ${showDay(item.date)}</p></div><div class="actions" style="width:auto">${item.status === "Locked" ? `<button class="btn btn-small" type="button" data-unlock="${item.id}">Unlock</button>` : `<button class="btn btn-small" type="button" data-visited="${item.id}">Pretend I visited</button>`}</div></div>`).join("") || emptyState("Nothing locked", "Lock savings you don’t need soon.")}</section><section class="panel"><h2 style="margin-bottom:10px">How it works</h2><ul class="ticks">${["Locked money can’t be sent, spent or moved online.", "It stays locked even if someone has your password.", "To unlock it, you visit a branch with your NIC."].map((text) => `<li>${icon("check", 17)}<span>${text}</span></li>`).join("")}</ul></section></div>`;
      };
      main.onclick = (event) => {
        if (!event.target.closest("[data-lock]")) return;
        askForm({ title: "Lock money", fields: [{ name: "amount", label: "Amount, in LKR", amount: true }, { name: "account", label: "Take it from", options: payerOptions() }], yes: "Lock it", check: (v) => ({ amount: shortBy(v.account, v.amount) }), save: (v) => { debit({ from: v.account, amount: v.amount, name: "Money lock", kind: "Own transfer" }); db.locks.unshift({ id: `h${Date.now()}`, account: v.account, amount: v.amount, date: today(), status: "Locked" }); paint(); toast("Money locked"); } });
      };
      root.addEventListener("click", async (event) => {
        const unlock = event.target.closest("[data-unlock]");
        const visited = event.target.closest("[data-visited]");
        const item = db.locks.find((lock) => lock.id === (unlock?.dataset.unlock || visited?.dataset.visited));
        if (!item) return;
        if (unlock && !(await askSure("Unlock this money?", "You’ll need to visit a branch with your NIC. In this demo, you can pretend you did.", "Ask to unlock"))) return;
        if (unlock) item.status = "Visit a branch";
        else {
          if (!(await busy(visited))) return;
          credit({ to: item.account, amount: item.amount, name: "Money lock", kind: "Own transfer" });
          db.locks = db.locks.filter((lock) => lock !== item);
        }
        store.save();
        paint();
        toast(unlock ? "Visit a branch to finish" : "Money unlocked");
      });
      paint();
    }
  },
  freeze: {
    name: "Freeze everything",
    render: (root) => {
      const on = safety.frozen;
      root.innerHTML = `<section class="panel narrow"><div class="big-state"><span class="state-mark ${on ? "is-bad" : ""}">${icon(on ? "lock" : "shield", 30)}</span><h2>${on ? "Everything is frozen" : "Your money is moving as normal"}</h2><p class="muted">${on ? "Nothing can leave your accounts or cards until you unfreeze." : "Lost your phone or seen something odd? Stop everything with one button."}</p><button class="btn ${on ? "" : "btn-primary"}" type="button" data-freeze>${on ? "Unfreeze" : "Freeze everything"}</button></div><div class="halves" style="margin-top:24px"><div><h3 style="margin-bottom:10px">What stops</h3><ul class="ticks">${["Transfers and standing orders", "Bills, reloads and QR payments", "Your card and virtual cards"].map((text) => `<li>${icon("close", 17)}<span>${text}</span></li>`).join("")}</ul></div><div><h3 style="margin-bottom:10px">What still works</h3><ul class="ticks">${["Money coming in", "Seeing your balances", "Messages and help"].map((text) => `<li>${icon("check", 17)}<span>${text}</span></li>`).join("")}</ul></div></div></section>`;
      $("[data-freeze]", root).addEventListener("click", async () => {
        if (!(await (on ? askCode() : askSure("Freeze everything?", "All payments and cards stop straight away. You can undo this with a one-time code.", "Freeze now")))) return;
        if (!on) safety.cardWas = db.card.frozen;
        safety.frozen = !on;
        db.card.frozen = !on || safety.cardWas;
        store.save();
        location.reload();
      });
    }
  },
  checks: {
    name: "Payment checks",
    render: (root) => {
      root.innerHTML = `<div class="split"><section class="panel">${toggleRow("scam", "Scam check", "Asks a few questions before a large first payment to someone.", safety.scam)}<div class="field" style="margin:6px 0 16px"><label for="s-from">Check first payments from</label><select class="input" id="s-from" name="scamFrom">${AMOUNTS.map((n) => `<option value="${n}" ${n === safety.scamFrom ? "selected" : ""}>LKR ${plain(n)}</option>`).join("")}</select></div>${toggleRow("names", "Name check", "Compares the name you type with the name on the account.", safety.names)}</section><section class="panel"><h2 style="margin-bottom:10px">Try the name check</h2><p class="muted" style="margin-bottom:12px">Send money to someone new. In this demo, the last digit of the account number decides the answer.</p><dl class="facts">${factRows([["Ends in 9", "Doesn’t match"], ["Ends in 8", "Nearly matches"], ["Any other", "Matches"]])}</dl><a class="btn btn-wide" href="transfer.html#send" style="margin-top:14px">Send money</a></section></div>`;
      root.addEventListener("change", (event) => { const { name, checked, value } = event.target; safety[name] = name === "scamFrom" ? Number(value) : checked; store.save(); toast("Settings saved"); });
    }
  },
  trusted: {
    name: "Trusted person",
    render: (root) => {
      const trusted = safety.trusted;
      if (!trusted) {
        flow(root, { intro: "Choose someone to approve your large transfers. They can say yes or no, but they can’t see your balance or move your money.", review: false, code: true, action: "Add trusted person", again: "See trusted person", fields: [{ name: "name", label: "Who do you trust?", type: "picks", options: () => db.people.map((person) => ({ id: person.name, name: person.name })) }, { name: "from", label: "Ask them for transfers from", type: "select", value: "50000", first: false, options: AMOUNTS.map((n) => [String(n), `LKR ${plain(n)}`]) }], submit: (v) => { safety.trusted = { name: v.name, from: Number(v.from) }; return { title: "Trusted person added", text: "They’ll be asked before a large transfer goes out." }; } });
        root.addEventListener("click", (event) => { if (event.target.closest("[data-again]")) again(); });
        return;
      }
      root.innerHTML = `<section class="panel narrow"><div class="big-state"><span class="avatar state-mark">${esc(initials(trusted.name))}</span><h2>${esc(trusted.name)}</h2><p class="muted">Approves your transfers from LKR ${plain(trusted.from)}</p><button class="btn btn-danger" type="button" data-remove>Remove</button></div>${note("They have to approve being removed. That stops a thief from switching this off.")}</section>`;
      $("[data-remove]", root).addEventListener("click", async () => {
        if (!(await askCode()) || !(await askTrusted("Stop being the trusted person"))) return;
        safety.trusted = null;
        store.save();
        again();
        toast("Trusted person removed");
      });
    }
  },
  call: {
    name: "Is this call real?",
    render: (root) => {
      const paint = () => {
        const on = safety.calling;
        root.innerHTML = `<div class="stackup narrow"><section class="panel"><div class="big-state"><span class="state-mark ${on ? "is-good" : "is-bad"}">${icon("phone", 30)}</span><h2 aria-live="polite">${on ? "Yes, we’re calling you now" : "We’re not calling you right now"}</h2><p class="muted">${on ? "It’s about your new card. We still won’t ask for a password, PIN or code." : "If someone on the phone says they’re from the bank, hang up."}</p><button class="btn btn-primary" type="button" data-look>Check again</button></div></section><section class="panel">${toggleRow("calling", "Pretend the bank is calling", "Only for this demo, to show the other answer.", on)}</section>${note("A real bank call never asks you to share a code, install an app or move your money.")}</div>`;
      };
      root.addEventListener("click", async (event) => { const button = event.target.closest("[data-look]"); if (button && await busy(button)) { paint(); toast("Checked just now"); } });
      root.addEventListener("change", (event) => { safety.calling = event.target.checked; store.save(); paint(); });
      paint();
    }
  }
});
