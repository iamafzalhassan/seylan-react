const sameName = (a, b) => a.trim().toLowerCase().replace(/\s+/g, " ") === b.trim().toLowerCase().replace(/\s+/g, " ");
const checkName = ({ name, number }) => {
  const known = db.people.find((person) => person.number === number);
  if (known) return sameName(known.name, name) ? "match" : name.trim().split(/\s+/).some((part) => known.name.toLowerCase().split(" ").includes(part.toLowerCase())) ? "close" : "none";
  return { 8: "close", 9: "none" }[number.slice(-1)] || "match";
};
const nameNote = (to) => ({ match: note("The name matches this account."), close: note("The name is close, but not the same. Check it with the person first.", true), none: note("The name doesn’t match this account. It could be a mistake or a scam.", true) })[checkName(to)];

const paidBefore = (to) => db.transfers.some((item) => item.number === to.number && item.status === "Sent");
const risky = (to, amount) => (db.safety.scam && !paidBefore(to) && amount >= db.safety.scamFrom) || (db.safety.names && !db.people.some((person) => person.number === to.number) && checkName(to) === "none");

const SIGNS = ["Someone told me to move my money to keep it safe", "Someone is rushing me, or told me to keep this secret", "I only know this person online"];
const askScam = (to, amount) => new Promise((resolve) => {
  let left = pause.think;
  const box = askDialog(`<h2>Take a moment</h2><p class="muted" style="margin-top:8px">This is your first payment to ${esc(to.name)}. Once LKR ${plain(amount)} is sent, it’s hard to get back.</p><fieldset class="signs"><legend class="label">Tick anything that’s true</legend>${SIGNS.map((sign) => `<label class="check"><input type="checkbox" name="sign">${sign}</label>`).join("")}</fieldset><div class="form-actions" style="margin-top:22px"><button class="btn" type="button" data-go disabled>Continue in ${left}</button><button class="btn btn-primary" type="button" data-close>Don’t send</button></div>`);
  const go = $("[data-go]", box);
  const ready = () => { go.disabled = false; go.textContent = "Continue"; };
  const clock = setInterval(() => { left -= 1; if (left > 0) go.textContent = `Continue in ${left}`; else { clearInterval(clock); ready(); } }, 1000);
  if (left <= 0) ready();
  go.addEventListener("click", () => {
    if (!$("[name=sign]:checked", box)) { resolve(true); box.close(); return; }
    box.innerHTML = `<h2 tabindex="-1">This looks like a scam</h2><p class="muted" style="margin:8px 0 14px">We’ve stopped this payment. No bank or police officer will ever ask you to move money to keep it safe.</p>${note('Talk to someone you trust, or call us on <a class="link" href="tel:+94112008888">011 2 00 88 88</a>.', true)}<div class="form-actions" style="margin-top:22px"><button class="btn btn-primary" type="button" data-close>Close</button></div>`;
    $("h2", box).focus();
  });
  box.addEventListener("close", () => { clearInterval(clock); resolve(false); });
});

const askTrusted = (what) => new Promise((resolve) => {
  const { name } = db.safety.trusted;
  const box = askDialog(`<h2>Waiting for ${esc(name)}</h2><p class="muted" style="margin-top:8px">We’ve asked your trusted person to approve this.</p><div class="waiting">${LOADER}<p>${what}</p></div>${note("No one was contacted. In this demo, you answer for them.")}<div class="form-actions" style="margin-top:22px"><button class="btn" type="button" data-no>They say no</button><button class="btn btn-primary" type="button" data-yes>They approve</button></div>`);
  $("[data-yes]", box).addEventListener("click", async (event) => { if (!(await busy(event.currentTarget))) return; resolve(true); box.close(); });
  $("[data-no]", box).addEventListener("click", () => { box.close(); toast("Your trusted person said no"); });
  box.addEventListener("close", () => resolve(false));
});
