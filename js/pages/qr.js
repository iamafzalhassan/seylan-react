const SHOPS = [{ id: "grocery", name: "Corner Grocery", text: "Colombo 5", icon: "bill", amount: "" }, { id: "kottu", name: "Kottu House", text: "Bill for LKR 1,850", icon: "bill", amount: 1850 }, { id: "pharmacy", name: "City Pharmacy", text: "Bill for LKR 2,460", icon: "bill", amount: 2460 }, { id: "tuk", name: "Three-wheeler ride", text: "You enter the fare", icon: "bill", amount: "" }];
const shopById = (id) => SHOPS.find((shop) => shop.id === id);
const demoCode = (parts) => `Seylan concept demo, not a real payment; ${parts}`;
const plainText = (text) => text.normalize("NFKD").replace(/[^\x20-\x7e]/g, "").slice(0, 18);

runViews({
  scan: {
    name: "Scan to pay",
    render: (root) => sections(root, {
      pay: ["Pay a shop", (node) => flow(node, {
        intro: "The real app would open your camera here. In this demo, choose a shop and we’ll read its code.",
        spends: true, code: true, again: "Pay another shop", action: (v) => `Pay LKR ${plain(toNumber(v.amount))}`,
        fields: [{ name: "shop", label: "Shop code", type: "picks", options: SHOPS }, { type: "html", html: (v) => `<div class="viewfinder ${v.shop ? "is-read" : ""}"><div class="finder-code">${v.shop ? qrSvg(demoCode(`shop=${v.shop}`)) : icon("qr", 64)}</div><p>${v.shop ? `Code read: ${esc(shopById(v.shop).name)}` : "Waiting for a code"}</p></div>` }, { name: "amount", label: "Amount", type: "amount" }, { name: "from", label: "Pay from", type: "accounts", options: payable }],
        change: (name, v) => { if (name === "shop") v.amount = shopById(v.shop).amount ? plain(shopById(v.shop).amount) : ""; },
        check: (v) => ({ amount: v.shop && shopById(v.shop).amount && toNumber(v.amount) !== shopById(v.shop).amount ? `This bill is for LKR ${plain(shopById(v.shop).amount)}.` : "" }),
        slip: (v) => ({ label: "You’re paying", amount: toNumber(v.amount), from: v.from, rows: [["Shop", shopById(v.shop)?.name], ["From", accountById(v.from).name], ["Left after this", accountById(v.from).balance - toNumber(v.amount)]] }),
        submit: (v) => {
          const ref = makeRef("QR");
          const { name } = shopById(v.shop);
          debit({ from: v.from, amount: toNumber(v.amount), name, kind: "QR payment" });
          db.qr.unshift({ ref, date: today(), name, from: v.from, amount: toNumber(v.amount) });
          return { title: "Shop paid", text: "This was a demo payment. No real money moved.", ref };
        }
      })],
      history: ["QR history", (node) => { node.innerHTML = `<section class="panel">${table(["Shop", "Paid from", "Date", "Reference", "Receipt", "Amount#"], db.qr.map((item) => [esc(item.name), esc(accountById(item.from)?.name || "Unlinked account"), showDay(item.date), item.ref, receiptButton(item), money(item.amount)]))}</section>`; }]
    })
  },
  mine: {
    name: "Your QR code",
    render: (root) => {
      const v = { account: "salary", amount: "", note: "" };
      const accounts = spendable();
      root.innerHTML = `<div class="split"><section class="panel"><p class="muted" style="margin-bottom:18px">Show this to someone and they can pay you without typing your account number.</p><form class="stackup" novalidate autocomplete="off"> <div class="field" role="radiogroup" aria-label="Pay into"><span class="label">Pay into</span>${pickAccounts("account", v.account, accounts)}</div> <div class="grid-2"><div class="field"><label for="q-amount">Amount <span class="muted">(optional)</span></label><input class="input" id="q-amount" name="amount" inputmode="decimal" placeholder="Let them choose"></div> <div class="field"><label for="q-note">What it’s for <span class="muted">(optional)</span></label><input class="input" id="q-note" name="note" maxlength="40"></div></div></form></section> <aside class="qr-card mesh" id="qr-card"></aside></div>`;
      const paint = () => {
        const account = accountById(v.account);
        const amount = toNumber(v.amount);
        const extra = plainText(v.note);
        $("#qr-card").className = `qr-card mesh ${account.mesh}`;
        $("#qr-card").innerHTML = `${RIBBON}<p class="qr-name">${esc(db.user.name)}</p><p>${esc(account.name)} ${mask(account.number)}</p><div class="qr-box" id="qr-box">${qrSvg(demoCode(`acct=${account.number.slice(-4)}${amount > 0 ? `; amt=${amount.toFixed(2)}` : ""}${extra ? `; ${extra}` : ""}`))}</div><p class="qr-amount">${amount > 0 ? money(amount) : "Any amount"}</p>${v.note ? `<p class="truncate">${esc(v.note)}</p>` : ""}<button class="btn" type="button" data-save-qr>Save image</button>`;
      };
      root.addEventListener("input", (event) => { v[event.target.name] = event.target.value; paint(); });
      root.addEventListener("submit", (event) => event.preventDefault());
      root.addEventListener("click", (event) => {
        if (!event.target.closest("[data-save-qr]")) return;
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([$("#qr-box").innerHTML], { type: "image/svg+xml" }));
        link.download = "seylan-demo-qr.svg";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        toast("QR code saved");
      });
      paint();
    }
  },
  split: {
    name: "Split a bill",
    render: (root) => {
      const v = { name: "", total: "", people: [] };
      const shareOf = () => Math.floor(toNumber(v.total) * 100 / (v.people.length + 1)) / 100;
      const left = (item) => item.shares.filter((share) => !share.paid).reduce((sum, share) => sum + share.amount, 0);
      const show = sections(root, {
        fresh: ["New split", (node) => {
          node.innerHTML = `<div class="split"><section class="panel"><form class="stackup" id="split-form" novalidate autocomplete="off"> <div class="grid-2"><div class="field"><label for="t-name">What was it for?</label><input class="input" id="t-name" name="name" maxlength="50" value="${esc(v.name)}" placeholder="For example, Lunch"><span class="error" data-error="name" role="alert"></span></div> <div class="field"><label for="t-total">Total you paid, in LKR</label><input class="input" id="t-total" name="total" inputmode="decimal" value="${esc(v.total)}"><span class="error" data-error="total" role="alert"></span></div></div> <div class="field" role="group" aria-label="Split with"><span class="label">Split with</span><div class="picks">${db.people.map((person) => `<label class="pick"><input type="checkbox" name="people" value="${esc(person.id)}" ${v.people.includes(person.id) ? "checked" : ""}><span class="avatar">${esc(initials(person.name))}</span><div><p class="truncate">${esc(person.name)}</p></div></label>`).join("")}</div><span class="error" data-error="people" role="alert"></span></div> <div class="form-actions"><button class="btn btn-primary" type="submit">Ask for the money</button></div></form></section> <aside class="panel" aria-live="polite" id="split-sum"></aside></div>`;
          const paint = () => {
            const each = shareOf();
            const mine = toNumber(v.total) - each * v.people.length;
            $("#split-sum").innerHTML = `<p class="muted">Each person pays you</p><p class="balance" style="font-size:30px;margin-bottom:12px">${money(v.people.length ? each : 0)}</p><dl class="facts">${factRows([["Total", toNumber(v.total)], ["People, with you", String(v.people.length + 1)], ["Your share", v.people.length ? mine : toNumber(v.total)]])}</dl>`;
          };
          const form = $("form", node);
          form.addEventListener("input", (event) => {
            if (event.target.name === "people") v.people = $$("[name=people]:checked", form).map((input) => input.value);
            else v[event.target.name] = event.target.value;
            setError(form, event.target.name, "");
            paint();
          });
          form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (showErrors(form, { name: v.name.trim() ? "" : "Enter what it was for.", total: toNumber(v.total) > 0 ? "" : "Enter an amount above zero.", people: v.people.length ? "" : "Choose at least one person." })) return;
            if (!(await busy(event))) return;
            db.splits.unshift({ id: `t${Date.now()}`, name: v.name.trim(), date: today(), total: toNumber(v.total), shares: v.people.map((id) => ({ name: db.people.find((person) => person.id === id).name, amount: shareOf(), paid: false })) });
            store.save();
            Object.assign(v, { name: "", total: "", people: [] });
            show("open");
            toast("Requests saved. Nobody was contacted in this demo.");
          });
          paint();
        }],
        open: ["Your splits", (node) => {
          node.innerHTML = db.splits.length ? `<div class="stackup">${db.splits.map((item) => `<section class="panel"><div class="panel-head" style="margin-bottom:4px"><div><h2>${esc(item.name)}</h2><p class="small muted">${showDay(item.date)}</p></div><div class="right"><p>${left(item) ? money(left(item)) : "All paid"}</p>${left(item) ? '<p class="small muted">still to come</p>' : ""}</div></div>${item.shares.map((share, i) => `<div class="list-row"><span class="avatar">${esc(initials(share.name))}</span><div><p>${esc(share.name)}</p><p class="small muted">${money(share.amount)}</p></div>${share.paid ? chip("Paid") : `<button class="btn btn-small" type="button" data-paid="${item.id}" data-i="${i}">Mark as paid</button>`}</div>`).join("")}</section>`).join("")}</div>` : `<section class="panel">${emptyState("No splits yet", "Start one and it will show up here.")}</section>`;
        }]
      });
      root.addEventListener("click", (event) => {
        const button = event.target.closest("[data-paid]");
        if (!button) return;
        db.splits.find((item) => item.id === button.dataset.paid).shares[button.dataset.i].paid = true;
        store.save();
        show("open");
        toast("Marked as paid");
      });
    }
  },
  cash: {
    name: "Cash without a card",
    render: (root) => {
      const show = sections(root, {
        get: ["Get a code", (node) => flow(node, {
          intro: "Get a one-time code, then type it at the cash machine instead of using your card.",
          spends: true, code: true, again: "Get another code", action: "Get my code",
          warn: "Anyone with this code can take the money. Only share it with someone you trust.",
          fields: [{ name: "who", label: "Who’s collecting?", type: "segment", value: "Me", options: ["Me", "Someone else"] }, { name: "phone", label: "Their mobile number", type: "digits", full: true, least: 10, most: 10, wrong: "Enter 10 digits, starting with 0.", placeholder: "0770000123", show: (v) => v.who === "Someone else" }, { name: "amount", label: "Amount", type: "amount", quick: [2000, 5000, 10000, 20000], hint: "In steps of LKR 500, up to LKR 40,000" }, { name: "from", label: "Take it from", type: "accounts", options: payers }],
          check: (v) => ({ phone: v.who === "Someone else" && !/^0/.test(digits(v.phone)) ? "Enter 10 digits, starting with 0." : "", amount: toNumber(v.amount) % 500 ? "Enter an amount in steps of LKR 500." : toNumber(v.amount) > 40000 ? "You can take up to LKR 40,000 at a time." : "" }),
          slip: (v) => ({ label: "Cash to collect", amount: toNumber(v.amount), from: v.from, rows: [["Collected by", v.who], ["From", accountById(v.from).name], ["Left after this", accountById(v.from).balance - toNumber(v.amount)]] }),
          submit: (v) => {
            const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
            const ref = makeRef("ATM");
            debit({ from: v.from, amount: toNumber(v.amount), name: "Cash without a card", kind: "Cash" });
            db.codes.unshift({ ref, code, date: today(), who: v.who === "Me" ? "You" : v.phone, amount: toNumber(v.amount), from: v.from, status: "Ready" });
            return { title: `Your code is ${code.slice(0, 3)} ${code.slice(3)}`, text: "Use it within 24 hours. This is a demo, so it won’t work at a real cash machine.", ref };
          }
        })],
        codes: ["Your codes", (node) => { node.innerHTML = `<section class="panel">${table(["Code", "Collected by", "Date", "Status", "Actions", "Amount#"], db.codes.map((item) => [item.status === "Ready" ? `${item.code.slice(0, 3)} ${item.code.slice(3)}` : "Not in use", item.who, showDay(item.date), chip(item.status), item.status === "Ready" ? `<button class="btn btn-small" type="button" data-cancel-code="${item.ref}">Cancel</button>` : "None", money(item.amount)]), ["No codes yet", "Codes you create will show up here."])}</section>`; }]
      });
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-cancel-code]");
        if (!button || !(await askSure("Cancel this code?", "It stops working straight away and the money goes back to your account.", "Cancel code"))) return;
        const item = db.codes.find((code) => code.ref === button.dataset.cancelCode);
        item.status = "Cancelled";
        credit({ to: item.from, amount: item.amount, name: "Cash code cancelled", kind: "Refund" });
        store.save();
        show("codes");
        toast("Code cancelled");
      });
    }
  }
});
