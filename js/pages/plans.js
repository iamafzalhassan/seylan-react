const accountName = (id) => esc(accountById(id).name);

const renderScheduled = () => {
  main.innerHTML = `${tabs("scheduled")}<div id="view"></div>`;
  const root = $("#view");
  const rows = (past) => db.transfers.filter((t) => (past ? t.status === "Cancelled" : t.status === "Scheduled")).map((t) => [`${esc(t.to)}<p class="small muted">${esc(t.bank)} ${mask(t.number)}</p>`, accountName(t.from), showDay(t.date), past ? chip(t.status) : `<button class="btn btn-small" type="button" data-cancel="${t.ref}">Cancel transfer</button>`, money(t.amount)]);
  const heads = ["To", "From", "Send date", "Status", "Amount#"];
  const show = sections(root, { upcoming: ["Upcoming", (node) => { node.innerHTML = `<section class="panel">${table(heads, rows(false), ["Nothing scheduled", 'Choose “On a later date” when you <a class="link" href="#send">send money</a>.'])}</section>`; }], past: ["Cancelled", (node) => { node.innerHTML = `<section class="panel">${table(heads, rows(true), ["No cancelled transfers", "Transfers you cancel will show up here."])}</section>`; }] });
  root.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-cancel]");
    if (!button) return;
    const item = db.transfers.find((t) => t.ref === button.dataset.cancel);
    if (!(await askSure("Cancel this transfer?", `LKR ${plain(item.amount)} to ${esc(item.to)} won’t be sent.`, "Cancel transfer"))) return;
    item.status = "Cancelled";
    store.save();
    show("upcoming");
    toast("Transfer cancelled");
  });
};

const renderStanding = () => {
  main.innerHTML = `${tabs("standing")}<div id="view"></div>`;
  const root = $("#view");
  const show = sections(root, {
    orders: ["Your orders", (node) => {
      node.innerHTML = `<section class="panel">${table(["Pay to", "From", "How often", "Next payment", "Status", "Amount#"], db.standing.map((item) => [`${esc(item.name)}<p class="small muted">${esc(item.bank)} ${mask(item.number)}${item.note ? `<br>${esc(item.note)}` : ""}</p>`, accountName(item.from), item.every, `${item.status === "Active" ? showDay(item.next) : "On hold"}${item.end ? `<p class="small muted">Last one ${showDay(item.end)}</p>` : ""}`, `<div class="actions"><button class="btn btn-small" type="button" data-hold="${item.id}">${item.status === "Active" ? "Pause" : "Resume"}</button><button class="btn btn-small btn-danger" type="button" data-stop="${item.id}">Stop</button></div>`, money(item.amount)]), ["No standing orders", "Set one up for rent, savings or anything you pay regularly."])}</section>`;
    }],
    runs: ["Payment history", (node) => { node.innerHTML = `<section class="panel">${table(["Paid to", "From", "Date", "Status", "Amount#"], db.standingRuns.map((run) => [esc(run.name), accountName(run.from), showDay(run.date), chip(run.status), money(run.amount)]))}</section>`; }]
  });
  root.addEventListener("click", async (event) => {
    const hold = event.target.closest("[data-hold]");
    const stop = event.target.closest("[data-stop]");
    if (hold) {
      const item = db.standing.find((s) => s.id === hold.dataset.hold);
      item.status = item.status === "Active" ? "Paused" : "Active";
      toast(item.status === "Active" ? "Standing order resumed" : "Standing order paused");
    } else if (stop) {
      const item = db.standing.find((s) => s.id === stop.dataset.stop);
      if (!(await askSure(`Stop paying ${esc(item.name)}?`, "This ends the standing order for good. To take a break, pause it instead.", "Stop standing order"))) return;
      db.standing = db.standing.filter((s) => s !== item);
      toast("Standing order stopped");
    } else return;
    store.save();
    show("orders");
  });
};

const renderNewStanding = () => {
  main.innerHTML = `${tabs("new-standing")}<div id="view"></div>`;
  flow($("#view"), {
    intro: "Pay the same amount to the same person automatically.",
    spends: true, code: true, action: "Create standing order", again: "Create another",
    fields: [{ name: "from", label: "From", type: "accounts" }, { name: "to", label: "Pay to", type: "select", full: true, first: "Choose a beneficiary", options: () => db.people.map((person) => [person.id, `${person.name}, ${person.bank}`]), hint: 'Not listed? <a class="link" href="#beneficiaries">Add them first</a>' }, { name: "amount", label: "Amount each time", type: "amount" }, { name: "every", label: "How often", type: "segment", value: "Monthly", options: ["Weekly", "Monthly", "Yearly"] }, { name: "next", label: "First payment", type: "date", min: () => isoDay(daysFromNow(1)) }, { name: "end", label: "Last payment", type: "date", optional: true, min: () => isoDay(daysFromNow(1)) }, { name: "note", label: "Reference", type: "text" }],
    check: (v) => ({ end: v.end && v.next && v.end < v.next ? "Choose a date after the first payment." : "" }),
    slip: (v) => { const to = db.people.find((person) => person.id === v.to); return { label: `${v.every} payment`, amount: toNumber(v.amount), from: v.from, rows: [["From", accountById(v.from).name], ["To", to?.name, to?.bank], ["First payment", v.next && showDay(v.next)]] }; },
    submit: (v) => {
      const to = db.people.find((person) => person.id === v.to);
      db.standing.push({ id: `s${Date.now()}`, name: to.name, number: to.number, bank: to.bank, from: v.from, amount: toNumber(v.amount), every: v.every, next: v.next, end: v.end, note: v.note, status: "Active" });
      return { title: "Standing order created", text: `The first payment goes out on ${showDay(v.next)}.`, ref: makeRef("STO") };
    }
  });
};
