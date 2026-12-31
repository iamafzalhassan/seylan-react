const SAMPLE_PROOF = { "NIC number": "000000000000", "Passport number": "N0000000" };

const stepForm = (form, check) => {
  const parts = $$("[data-part]", form);
  const identity = form.elements.identity;
  const next = $("[data-next]", form);
  const last = next.dataset.next;
  let at = 0;
  const show = (part) => {
    at = part;
    parts.forEach((node, i) => { node.hidden = i !== at; });
    $("#count").textContent = `Step ${at + 1} of ${parts.length}`;
    next.textContent = at === parts.length - 1 ? last : "Continue";
    $("[data-leave]", form).hidden = at > 0;
    $("[data-back]", form).hidden = at === 0;
  };
  const move = (part) => { show(part); $("input, select", parts[at]).focus(); };
  form.addEventListener("change", (event) => {
    if (event.target.name !== "proof") return;
    identity.setAttribute("aria-label", event.target.value);
    identity.value = SAMPLE_PROOF[event.target.value];
    setError(form, "identity", "");
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const value = (name) => form.elements[name].value.trim();
    const common = { email: /^\S+@\S+\.\S+$/.test(value("email")) ? "" : "Enter an email like name@example.com.", mobile: /^\+94\d{9}$/.test(value("mobile").replace(/\s/g, "")) ? "" : "Enter +94 followed by 9 digits.", account: /^\d{6,}$/.test(value("account").replace(/\s/g, "")) ? "" : "Enter the account number, digits only.", identity: value("identity") ? "" : `Enter your ${form.elements.proof.value}.` };
    const here = Object.entries({ ...common, ...check(value) }).filter(([name]) => $(`[data-error="${name}"]`, parts[at]));
    if (showErrors(form, Object.fromEntries(here))) return;
    if (at < parts.length - 1) { move(at + 1); return; }
    if (!(await busy(event))) return;
    form.hidden = true;
    $("#intro").hidden = true;
    $("#finished").hidden = false;
    $("#finished h1").focus();
  });
  $("[data-back]", form).addEventListener("click", () => move(at - 1));
  show(0);
};
