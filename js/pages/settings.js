const QUESTIONS = ["What is your pet’s name?", "What was your first school?", "What town were you born in?", "What was your first job?", "Who was your favourite teacher?"];
const prefs = db.settings;

const again = runViews({
  profile: { name: "Profile", render: (root) => { root.innerHTML = `<div class="halves"><section class="panel"><h2 style="margin-bottom:6px">Personal details</h2><dl class="facts">${factRows([["Full name", db.user.name], ["NIC", "Ends in 123V"], ["Nationality", "Sri Lankan"], ["Customer since", "2016"]])}</dl></section><section class="panel"><h2 style="margin-bottom:6px">Contact details</h2><dl class="facts">${factRows([["Email", "afzal@example.com"], ["Mobile", "+94 77 000 0123"], ["Address", "12 Sample Road"], ["City", "Colombo"], ["Home phone", "Not given"], ["Office phone", "Not given"], ["Branch", "Colombo"]])}</dl></section></div><div style="margin-top:16px">${note('To keep your account safe, these details can only be changed at a branch. Bring your NIC. <a class="link" href="services.html#messages">Ask us a question</a>')}</div>`; } },
  password: { name: "Password", render: (root) => flow(root, { intro: "Your password expires in 120 days. This is a demo, so don’t type a real password.", review: false, code: true, action: "Change password", again: "Change it again", fields: [{ name: "current", label: "Current password", type: "password", full: true }, { name: "fresh", label: "New password", type: "password" }, { name: "repeat", label: "New password again", type: "password" }, { type: "html", html: (v) => `<ul class="bar-list">${[["At least 8 characters", v.fresh.length > 7], ["A capital and a small letter", /[a-z]/.test(v.fresh) && /[A-Z]/.test(v.fresh)], ["A number", /\d/.test(v.fresh)]].map(([text, ok]) => `<li class="${ok ? "pos" : "muted"}">${icon(ok ? "check" : "info", 17)}${text}<span class="sr-only">${ok ? ", done" : ", still needed"}</span></li>`).join("")}</ul>` }], check: (v) => ({ fresh: v.fresh.length > 7 && /[a-z]/.test(v.fresh) && /[A-Z]/.test(v.fresh) && /\d/.test(v.fresh) ? (v.fresh === v.current ? "Choose one you’re not using now." : "") : "Use 8 or more characters, with a capital, a small letter and a number.", repeat: v.repeat === v.fresh ? "" : "The two passwords don’t match." }), submit: () => ({ title: "Password changed", text: "This was a demo. Nothing you typed was saved." }) }) },
  questions: { name: "Security questions", render: (root) => flow(root, { intro: "We ask one of these when you sign in. Use made-up answers in this demo.", review: false, code: true, action: "Save questions", again: "Edit again", fields: [1, 2].flatMap((n) => [{ name: `q${n}`, label: n === 1 ? "First question" : "Second question", type: "select", value: prefs.questions[n - 1] || "", options: QUESTIONS }, { name: `a${n}`, label: "Your answer", type: "password" }]), check: (v) => ({ q2: v.q1 && v.q1 === v.q2 ? "Choose a different question." : "" }), submit: (v) => { prefs.questions = [v.q1, v.q2]; return { title: "Questions saved", text: "Your answers were not stored in this demo.", rows: [] }; } }) },
  codes: {
    name: "Codes and sign-in",
    render: (root) => {
      const paint = () => {
        root.innerHTML = `<div class="stackup narrow"><section class="panel" role="radiogroup" aria-label="Where to send one-time codes"><h2>Where to get one-time codes</h2><p class="muted small" style="margin:4px 0 14px">You need a code to send money or change security settings.</p><div class="picks">${[["sms", "SMS", "Mobile ending 123"], ["email", "Email", "afzal@example.com"], ["token", "Soft token", prefs.token ? "Ready on your phone" : "Set it up first"]].map(([id, name, text]) => `<label class="pick" ${id === "token" && !prefs.token ? 'style="opacity:.55"' : ""}><input type="radio" name="code" value="${id}" ${prefs.code === id ? "checked" : ""} ${id === "token" && !prefs.token ? "disabled" : ""}><div><p>${name}</p><p class="small muted truncate">${text}</p></div></label>`).join("")}</div></section> <section class="panel"><div class="panel-head" style="margin:0"><div><h2>Soft token</h2><p class="small muted">Get codes in the mobile app, even without a signal.</p></div><button class="btn ${prefs.token ? "btn-danger" : "btn-primary"}" type="button" data-token>${prefs.token ? "Turn off" : "Set up"}</button></div></section> <section class="panel">${toggleRow("three", "Three-factor sign-in", "Ask for your password, security question and a one-time code every time.", prefs.three)}</section></div>`;
      };
      root.addEventListener("change", async (event) => {
        const { name, value, checked } = event.target;
        if (await askCode()) { prefs[name] = name === "three" ? checked : value; store.save(); toast("Settings saved"); }
        paint();
      });
      root.addEventListener("click", async (event) => {
        if (!event.target.closest("[data-token]")) return;
        if (prefs.token && !(await askSure("Turn off soft token?", "Codes will come by SMS instead.", "Turn off"))) return;
        if (!(await askCode())) return;
        prefs.token = !prefs.token;
        if (!prefs.token && prefs.code === "token") prefs.code = "sms";
        store.save();
        paint();
        toast(prefs.token ? "Soft token is ready" : "Soft token is off");
      });
      paint();
    }
  },
  limits: { name: "Limits", render: (root) => flow(root, { intro: "Lower limits mean less can be taken if someone gets into your account.", review: false, code: true, action: "Save limits", again: "Edit again", fields: [{ name: "limit", label: "Transfers to other people, each day", type: "amount", value: () => plain(prefs.limit), hint: "Up to LKR 1,000,000 in this demo" }, { name: "billLimit", label: "Bills and government payments, each day", type: "amount", value: () => plain(prefs.billLimit), hint: "Up to LKR 1,000,000 in this demo" }], check: (v) => ({ limit: toNumber(v.limit) > 1000000 ? "Choose LKR 1,000,000 or less." : "", billLimit: toNumber(v.billLimit) > 1000000 ? "Choose LKR 1,000,000 or less." : "" }), submit: (v) => { prefs.limit = toNumber(v.limit); prefs.billLimit = toNumber(v.billLimit); return { title: "Limits saved", text: "They apply from your next payment." }; } }) },
  alerts: {
    name: "Alerts",
    render: (root) => {
      root.innerHTML = `<section class="panel narrow">${toggleRow("credit", "Money in", "When someone pays you.", prefs.alerts.credit)}${toggleRow("debit", "Money out", "When money leaves your account.", prefs.alerts.debit)}${toggleRow("due", "Bills due", "Three days before a saved bill is due.", prefs.alerts.due)}${toggleRow("login", "New sign-ins", "When your account is opened on a new device.", prefs.alerts.login)}${toggleRow("offers", "Offers", "Occasional news about cards and accounts.", prefs.alerts.offers)}</section>`;
      root.addEventListener("change", (event) => { prefs.alerts[event.target.name] = event.target.checked; store.save(); toast("Alerts saved"); });
    }
  },
  devices: {
    name: "Devices",
    render: (root) => {
      root.innerHTML = `<section class="panel narrow"><p class="muted" style="margin-bottom:8px">These devices have signed in to your account. Remove any you don’t recognise, then change your password.</p>${prefs.devices.map((item) => `<div class="list-row"><div><p>${item.name}</p><p class="small muted">${item.place}, ${item.when.toLowerCase()}</p></div>${item.current ? '<span class="chip">This device</span>' : `<button class="btn btn-small btn-danger" type="button" data-device="${item.id}">Remove</button>`}</div>`).join("")}</section>`;
      root.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-device]");
        if (!button || !(await askSure("Remove this device?", "It will be signed out straight away.", "Remove"))) return;
        prefs.devices = prefs.devices.filter((item) => item.id !== button.dataset.device);
        store.save();
        again();
        toast("Device removed");
      });
    }
  },
  simple: {
    name: "Simple view",
    render: (root) => {
      root.innerHTML = `<section class="panel narrow">${toggleRow("simple", "Simple view", "Bigger text and only the main buttons. Good for anyone who finds the full site busy.", SIMPLE)}<h3 style="margin:18px 0 10px">What changes</h3><ul class="ticks">${["Everything is larger and easier to read.", "The menu shows only the things people use most.", "The home page shows your money and your latest payments."].map((text) => `<li>${icon("check", 17)}<span>${text}</span></li>`).join("")}</ul></section>`;
      root.addEventListener("change", (event) => {
        try { localStorage.setItem("seylan-simple", event.target.checked ? "1" : ""); } catch { return; }
        location.reload();
      });
    }
  }
});
